// Public learner account: saved words for regular learning.
// Public users register on the public website; they have no
// admin-panel access (enforced by requireStaff on admin routes).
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
                    w.rohingya_hanifi_word, w.rohingya_latin_word, w.status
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

module.exports = { listSavedWords, saveWord, removeSavedWord };
