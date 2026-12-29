// Public learner account: saved words for regular learning.
// Public users register on the public website; they have no
// admin-panel access (enforced by requireStaff on admin routes).
const bcrypt = require("bcrypt");
const db = require("../config/database");

let tableReady = null;
function ensureSavedWordsTable() {
    if (!tableReady) {
        tableReady = db.query(`
            CREATE TABLE IF NOT EXISTS user_saved_words (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NOT NULL,
                word_id INT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                UNIQUE KEY uq_saved_word (user_id, word_id),
                INDEX idx_saved_user (user_id, created_at)
            )
        `).catch((error) => { tableReady = null; throw error; });
    }
    return tableReady;
}

async function listSavedWords(req, res) {
    try {
        await ensureSavedWordsTable();
        const [rows] = await db.query(
            `SELECT s.id AS saved_id, s.created_at AS saved_at,
                    w.id AS word_id, w.english_word,
                    w.rohingya_hanifi_word, w.rohingya_latin_word, w.status,
                    (SELECT english_definition FROM dictionary_meanings
                     WHERE word_id = w.id ORDER BY meaning_order ASC LIMIT 1) AS english_definition
             FROM user_saved_words s
             JOIN dictionary_words w ON w.id = s.word_id
             WHERE s.user_id = ?
             ORDER BY s.created_at DESC, s.id DESC
             LIMIT 500`,
            [req.user.id]
        );
        return res.json({ success: true, saved_words: rows });
    } catch (error) {
        console.error("LIST SAVED WORDS ERROR:", error);
        return res.status(500).json({ success: false, message: "Failed to load saved words." });
    }
}

async function saveWord(req, res) {
    const wordId = Number(req.body && req.body.word_id);
    if (!wordId) {
        return res.status(400).json({ success: false, message: "Word is required." });
    }
    try {
        await ensureSavedWordsTable();
        const [words] = await db.query(
            "SELECT id FROM dictionary_words WHERE id = ? AND status = 'published' LIMIT 1",
            [wordId]
        );
        if (!words.length) {
            return res.status(404).json({ success: false, message: "Published word not found." });
        }
        await db.query(
            "INSERT IGNORE INTO user_saved_words (user_id, word_id) VALUES (?, ?)",
            [req.user.id, wordId]
        );
        return res.status(201).json({ success: true, message: "Word saved to your learning list." });
    } catch (error) {
        console.error("SAVE WORD ERROR:", error);
        return res.status(500).json({ success: false, message: "Failed to save word." });
    }
}

async function removeSavedWord(req, res) {
    const wordId = Number(req.params.wordId);
    if (!wordId) {
        return res.status(400).json({ success: false, message: "Word is required." });
    }
    try {
        await ensureSavedWordsTable();
        await db.query(
            "DELETE FROM user_saved_words WHERE user_id = ? AND word_id = ?",
            [req.user.id, wordId]
        );
        return res.json({ success: true, message: "Word removed from your learning list." });
    } catch (error) {
        console.error("REMOVE SAVED WORD ERROR:", error);
        return res.status(500).json({ success: false, message: "Failed to remove saved word." });
    }
}

let listsReady = null;
function ensureWordListTables() {
    if (!listsReady) {
        listsReady = (async () => {
            await db.query(`
                CREATE TABLE IF NOT EXISTS user_word_lists (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    user_id INT NOT NULL,
                    name VARCHAR(150) NOT NULL,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    INDEX idx_lists_user (user_id)
                )`);
            await db.query(`
                CREATE TABLE IF NOT EXISTS user_word_list_items (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    list_id INT NOT NULL,
                    word_id INT NOT NULL,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    UNIQUE KEY uq_list_word (list_id, word_id)
                )`);
        })().catch((error) => { listsReady = null; throw error; });
    }
    return listsReady;
}

async function listWordLists(req, res) {
    try {
        await ensureWordListTables();
        const [lists] = await db.query(
            "SELECT id, name, created_at FROM user_word_lists WHERE user_id = ? ORDER BY id ASC",
            [req.user.id]
        );
        for (const list of lists) {
            const [items] = await db.query(
                `SELECT w.id AS word_id, w.english_word, w.rohingya_hanifi_word,
                        w.rohingya_latin_word,
                        (SELECT english_definition FROM dictionary_meanings
                         WHERE word_id = w.id ORDER BY meaning_order ASC LIMIT 1) AS english_definition
                 FROM user_word_list_items i
                 JOIN dictionary_words w ON w.id = i.word_id
                 WHERE i.list_id = ? ORDER BY i.id ASC`,
                [list.id]
            );
            list.words = items;
        }
        return res.json({ success: true, word_lists: lists });
    } catch (error) {
        console.error("LIST WORD LISTS ERROR:", error);
        return res.status(500).json({ success: false, message: "Failed to load word lists." });
    }
}

async function createWordList(req, res) {
    const name = String((req.body || {}).name || "").trim().slice(0, 150);
    if (!name) return res.status(400).json({ success: false, message: "List name is required." });
    try {
        await ensureWordListTables();
        const [result] = await db.query(
            "INSERT INTO user_word_lists (user_id, name) VALUES (?, ?)",
            [req.user.id, name]
        );
        return res.status(201).json({ success: true, message: "Word list created.", list: { id: result.insertId, name } });
    } catch (error) {
        console.error("CREATE WORD LIST ERROR:", error);
        return res.status(500).json({ success: false, message: "Failed to create word list." });
    }
}

async function deleteWordList(req, res) {
    const listId = Number(req.params.listId);
    try {
        await ensureWordListTables();
        const [owned] = await db.query(
            "SELECT id FROM user_word_lists WHERE id = ? AND user_id = ? LIMIT 1",
            [listId, req.user.id]
        );
        if (!owned.length) return res.status(404).json({ success: false, message: "Word list not found." });
        await db.query("DELETE FROM user_word_list_items WHERE list_id = ?", [listId]);
        await db.query("DELETE FROM user_word_lists WHERE id = ?", [listId]);
        return res.json({ success: true, message: "Word list deleted." });
    } catch (error) {
        console.error("DELETE WORD LIST ERROR:", error);
        return res.status(500).json({ success: false, message: "Failed to delete word list." });
    }
}

async function addWordToList(req, res) {
    const listId = Number(req.params.listId);
    const wordId = Number((req.body || {}).word_id);
    if (!listId || !wordId) return res.status(400).json({ success: false, message: "List and word are required." });
    try {
        await ensureWordListTables();
        const [owned] = await db.query(
            "SELECT id FROM user_word_lists WHERE id = ? AND user_id = ? LIMIT 1",
            [listId, req.user.id]
        );
        if (!owned.length) return res.status(404).json({ success: false, message: "Word list not found." });
        await db.query(
            "INSERT IGNORE INTO user_word_list_items (list_id, word_id) VALUES (?, ?)",
            [listId, wordId]
        );
        return res.status(201).json({ success: true, message: "Word added to list." });
    } catch (error) {
        console.error("ADD TO LIST ERROR:", error);
        return res.status(500).json({ success: false, message: "Failed to add word to list." });
    }
}

async function removeWordFromList(req, res) {
    const listId = Number(req.params.listId);
    const wordId = Number(req.params.wordId);
    try {
        await ensureWordListTables();
        const [owned] = await db.query(
            "SELECT id FROM user_word_lists WHERE id = ? AND user_id = ? LIMIT 1",
            [listId, req.user.id]
        );
        if (!owned.length) return res.status(404).json({ success: false, message: "Word list not found." });
        await db.query(
            "DELETE FROM user_word_list_items WHERE list_id = ? AND word_id = ?",
            [listId, wordId]
        );
        return res.json({ success: true, message: "Word removed from list." });
    } catch (error) {
        console.error("REMOVE FROM LIST ERROR:", error);
        return res.status(500).json({ success: false, message: "Failed to remove word from list." });
    }
}

async function changePassword(req, res) {
    const { current_password, new_password } = req.body || {};
    if (!current_password || !new_password || new_password.length < 8) {
        return res.status(400).json({ success: false, message: "Current password and a new password of at least 8 characters are required." });
    }
    try {
        const [rows] = await db.query("SELECT password_hash FROM users WHERE id = ? LIMIT 1", [req.user.id]);
        if (!rows.length) return res.status(404).json({ success: false, message: "User not found." });
        const matches = await bcrypt.compare(current_password, rows[0].password_hash);
        if (!matches) return res.status(401).json({ success: false, message: "Current password is incorrect." });
        const hash = await bcrypt.hash(new_password, 12);
        await db.query("UPDATE users SET password_hash = ? WHERE id = ?", [hash, req.user.id]);
        return res.json({ success: true, message: "Password changed." });
    } catch (error) {
        console.error("ACCOUNT CHANGE PASSWORD ERROR:", error);
        return res.status(500).json({ success: false, message: "Failed to change password." });
    }
}

module.exports = {
    listSavedWords, saveWord, removeSavedWord,
    listWordLists, createWordList, deleteWordList,
    addWordToList, removeWordFromList, changePassword
};
