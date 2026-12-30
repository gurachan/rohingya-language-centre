const db = require("../config/database");
let ready = null;
function ensureAudioColumns() {
    if (!ready) {
        ready = (async () => {
            const additions = [
                ["images", "file_name", "VARCHAR(255) NULL"],
                ["images", "mime_type", "VARCHAR(100) NULL"],
                ["images", "file_data", "LONGTEXT NULL"],
                ["images", "caption", "VARCHAR(500) NULL"],
                ["images", "credit", "VARCHAR(500) NULL"],
                ["audio", "meaning_id", "INT NULL"],
                ["dictionary_meanings", "latin_meaning", "VARCHAR(255) NULL"],
                ["audio", "audio_type", "VARCHAR(30) NOT NULL DEFAULT 'word'"],
                ["audio", "file_name", "VARCHAR(255) NULL"],
                ["audio", "mime_type", "VARCHAR(100) NULL"],
                ["audio", "file_data", "LONGTEXT NULL"],
                ["audio", "speaker", "VARCHAR(255) NULL"],
                ["audio", "consent", "TINYINT(1) NOT NULL DEFAULT 0"]
            ];
            for (const [table, column, definition] of additions) {
                const [rows] = await db.query(
                    `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS
                     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?`,
                    [table, column]);
                if (!rows.length) await db.query(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
            }
            const [languageRows] = await db.query(
                `SELECT COLUMN_TYPE FROM INFORMATION_SCHEMA.COLUMNS
                 WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'audio' AND COLUMN_NAME = 'language'`);
            const languageType = String(languageRows[0]?.COLUMN_TYPE || "");
            if (!languageType.includes("'english_uk'") || !languageType.includes("'english_us'")) {
                await db.query(`ALTER TABLE audio MODIFY language
                    ENUM('english','english_uk','english_us','rohingya_hanifi') NOT NULL`);
            }
        })().catch((error) => { ready = null; throw error; });
    }
    return ready;
}
module.exports = { ensureAudioColumns };
