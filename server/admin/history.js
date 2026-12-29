// Dictionary word history / audit trail.
// The table is created on demand so existing free-tier databases
// (TiDB) gain it without a manual migration step.

const db = require("../config/database");

let tableReady = null;

function ensureHistoryTable() {
    if (!tableReady) {
        tableReady = db.query(`
            CREATE TABLE IF NOT EXISTS dictionary_history (
                id INT AUTO_INCREMENT PRIMARY KEY,
                word_id INT NOT NULL,
                user_id INT NULL,
                user_name VARCHAR(255) NULL,
                action VARCHAR(100) NOT NULL,
                details TEXT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                INDEX idx_history_word (word_id, created_at)
            )
        `).catch((error) => {
            tableReady = null;
            throw error;
        });
    }
    return tableReady;
}

async function recordHistory(wordId, user, action, details) {
    try {
        if (!wordId) return;
        await ensureHistoryTable();
        await db.query(
            `INSERT INTO dictionary_history
                (word_id, user_id, user_name, action, details)
             VALUES (?, ?, ?, ?, ?)`,
            [
                wordId,
                user && user.id ? user.id : null,
                user ? (user.full_name || user.name || user.email || null) : null,
                action,
                details || null
            ]
        );
    } catch (error) {
        // History must never break the actual edit.
        console.error("RECORD HISTORY ERROR:", error.message);
    }
}

async function getHistory(req, res) {
    const wordId = Number(req.params.wordId);
    if (!wordId) {
        return res.status(400).json({ success: false, message: "Invalid dictionary word ID." });
    }
    try {
        await ensureHistoryTable();
        const [rows] = await db.query(
            `SELECT id, word_id, user_id, user_name, action, details, created_at
             FROM dictionary_history
             WHERE word_id = ?
             ORDER BY created_at DESC, id DESC
             LIMIT 200`,
            [wordId]
        );
        return res.json({ success: true, wordId, history: rows });
    } catch (error) {
        console.error("GET HISTORY ERROR:", error);
        return res.status(500).json({ success: false, message: "Failed to load word history." });
    }
}

module.exports = { ensureHistoryTable, recordHistory, getHistory };
