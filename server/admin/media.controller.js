// Dictionary media: images and audio for a word.
//
// Free hosting has no permanent file disk (Vercel), so small media
// files are stored in the existing TiDB database as base64 data in
// a LONGTEXT column added on demand. Limits keep the free database
// and serverless request size safe: images up to 2 MB, audio up
// to 3 MB. Pronunciation clips are normally far smaller.

const db = require("../config/database");
const { recordHistory } = require("./history");

const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
const MAX_AUDIO_BYTES = 3 * 1024 * 1024;

let columnsReady = null;

function ensureMediaColumns() {
    if (!columnsReady) {
        columnsReady = (async () => {
            const additions = [
                ["images", "file_name", "VARCHAR(255) NULL"],
                ["images", "mime_type", "VARCHAR(100) NULL"],
                ["images", "file_data", "LONGTEXT NULL"],
                ["images", "caption", "VARCHAR(500) NULL"],
                ["images", "credit", "VARCHAR(500) NULL"],
                ["audio", "file_name", "VARCHAR(255) NULL"],
                ["audio", "mime_type", "VARCHAR(100) NULL"],
                ["audio", "file_data", "LONGTEXT NULL"],
                ["audio", "speaker", "VARCHAR(255) NULL"],
                ["audio", "consent", "TINYINT(1) NOT NULL DEFAULT 0"]
            ];
            for (const [table, column, definition] of additions) {
                const [rows] = await db.query(
                    `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS
                     WHERE TABLE_SCHEMA = DATABASE()
                       AND TABLE_NAME = ? AND COLUMN_NAME = ?`,
                    [table, column]
                );
                if (rows.length === 0) {
                    await db.query(
                        `ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`
                    );
                }
            }
            // Older databases only allow english/rohingya_hanifi.
            // Expand the enum for the approved UK/US Kokoro voices.
            const [languageRows] = await db.query(
                `SELECT COLUMN_TYPE FROM INFORMATION_SCHEMA.COLUMNS
                 WHERE TABLE_SCHEMA = DATABASE()
                   AND TABLE_NAME = 'audio' AND COLUMN_NAME = 'language'`
            );
            const languageType = String(languageRows[0]?.COLUMN_TYPE || "");
            if (!languageType.includes("'english_uk'") ||
                !languageType.includes("'english_us'")) {
                await db.query(
                    `ALTER TABLE audio MODIFY language
                     ENUM('english', 'english_uk', 'english_us', 'rohingya_hanifi')
                     NOT NULL`
                );
            }
        })().catch((error) => {
            columnsReady = null;
            throw error;
        });
    }
    return columnsReady;
}

function parseDataUrl(dataUrl) {
    const match = /^data:([^;,]+);base64,([A-Za-z0-9+/=]+)$/.exec(
        String(dataUrl || "")
    );
    if (!match) return null;
    return { mimeType: match[1].toLowerCase(), base64: match[2] };
}

async function wordExists(wordId) {
    const [rows] = await db.query(
        "SELECT id, english_word, status FROM dictionary_words WHERE id = ? LIMIT 1",
        [wordId]
    );
    return rows[0] || null;
}

async function listMedia(req, res) {
    const wordId = Number(req.params.wordId);
    if (!wordId) {
        return res.status(400).json({ success: false, message: "Invalid dictionary word ID." });
    }
    try {
        await ensureMediaColumns();
        const [images] = await db.query(
            `SELECT id, word_id, image_path, file_name, mime_type, caption, credit, created_at
             FROM images WHERE word_id = ? ORDER BY id ASC`,
            [wordId]
        );
        const [audio] = await db.query(
            `SELECT id, word_id, language, audio_path, file_name, mime_type, speaker, consent, created_at
             FROM audio WHERE word_id = ? ORDER BY id ASC`,
            [wordId]
        );
        return res.json({ success: true, wordId, images, audio });
    } catch (error) {
        console.error("LIST MEDIA ERROR:", error);
        return res.status(500).json({ success: false, message: "Failed to load media." });
    }
}

async function addMedia(req, res) {
    const wordId = Number(req.params.wordId);
    const kind = String(req.body.kind || "").trim();
    if (!wordId || !["image", "audio"].includes(kind)) {
        return res.status(400).json({ success: false, message: "Invalid word or media type." });
    }

    const parsed = parseDataUrl(req.body.data_url);
    if (!parsed) {
        return res.status(400).json({ success: false, message: "Please choose a file to upload." });
    }

    const approxBytes = Math.floor(parsed.base64.length * 3 / 4);
    if (kind === "image") {
        if (!parsed.mimeType.startsWith("image/")) {
            return res.status(400).json({ success: false, message: "That file is not an image." });
        }
        if (approxBytes > MAX_IMAGE_BYTES) {
            return res.status(413).json({ success: false, message: "Image is too large. Maximum 2 MB." });
        }
    } else {
        if (!parsed.mimeType.startsWith("audio/")) {
            return res.status(400).json({ success: false, message: "That file is not audio." });
        }
        if (approxBytes > MAX_AUDIO_BYTES) {
            return res.status(413).json({ success: false, message: "Audio is too large. Maximum 3 MB." });
        }
        const language = String(req.body.language || "rohingya_hanifi");
        if (!["rohingya_hanifi", "english_uk", "english_us"].includes(language)) {
            return res.status(400).json({
                success: false,
                message: "Choose Rohingya human voice, English UK AI Emma, or English US AI Heart."
            });
        }
        if (language === "rohingya_hanifi" && !req.body.consent) {
            return res.status(400).json({
                success: false,
                message: "Please confirm the Rohingya speaker gave consent for this recording."
            });
        }
    }

    try {
        await ensureMediaColumns();
        const word = await wordExists(wordId);
        if (!word) {
            return res.status(404).json({ success: false, message: "Dictionary word not found." });
        }

        const fileName = String(req.body.file_name || "").slice(0, 255) || null;
        let insertId;

        if (kind === "image") {
            const [result] = await db.query(
                `INSERT INTO images
                    (word_id, image_path, file_name, mime_type, file_data, caption, credit)
                 VALUES (?, ?, ?, ?, ?, ?, ?)`,
                [
                    wordId, "pending", fileName, parsed.mimeType,
                    req.body.data_url,
                    String(req.body.caption || "").slice(0, 500) || null,
                    String(req.body.credit || "").slice(0, 500) || null
                ]
            );
            insertId = result.insertId;
            await db.query(
                "UPDATE images SET image_path = ? WHERE id = ?",
                [`/api/v1/dictionary/media/image/${insertId}`, insertId]
            );
        } else {
            const language = String(req.body.language || "rohingya_hanifi");
            const speaker = language === "english_uk"
                ? "Kokoro AI — Emma (British English)"
                : language === "english_us"
                    ? "Kokoro AI — Heart (American English)"
                    : String(req.body.speaker || "").slice(0, 255) || null;
            const [result] = await db.query(
                `INSERT INTO audio
                    (word_id, language, audio_path, file_name, mime_type, file_data, speaker, consent)
                 VALUES (?, ?, ?, ?, ?, ?, ?, 1)`,
                [
                    wordId, language, "pending", fileName, parsed.mimeType,
                    req.body.data_url, speaker
                ]
            );
            insertId = result.insertId;
            await db.query(
                "UPDATE audio SET audio_path = ? WHERE id = ?",
                [`/api/v1/dictionary/media/audio/${insertId}`, insertId]
            );
        }

        await recordHistory(
            wordId, req.user,
            kind === "image" ? "image_added" : "audio_added",
            `${kind === "image" ? "Image" : "Audio"} added${fileName ? `: ${fileName}` : ""}`
        );

        return res.status(201).json({
            success: true,
            message: kind === "image" ? "Image added." : "Audio added.",
            media: { id: insertId, kind, word_id: wordId }
        });
    } catch (error) {
        console.error("ADD MEDIA ERROR:", error);
        return res.status(500).json({ success: false, message: "Failed to add media." });
    }
}

async function deleteMedia(req, res) {
    const wordId = Number(req.params.wordId);
    const kind = String(req.params.kind || "");
    const mediaId = Number(req.params.mediaId);
    if (!wordId || !mediaId || !["image", "audio"].includes(kind)) {
        return res.status(400).json({ success: false, message: "Invalid media request." });
    }
    try {
        await ensureMediaColumns();
        const table = kind === "image" ? "images" : "audio";
        const [result] = await db.query(
            `DELETE FROM ${table} WHERE id = ? AND word_id = ?`,
            [mediaId, wordId]
        );
        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: "Media not found." });
        }
        await recordHistory(wordId, req.user, `${kind}_deleted`, `${kind} #${mediaId} deleted`);
        return res.json({ success: true, message: "Media deleted." });
    } catch (error) {
        console.error("DELETE MEDIA ERROR:", error);
        return res.status(500).json({ success: false, message: "Failed to delete media." });
    }
}

// Serves the stored file. Used by the public dictionary for
// published words and by the admin panel (same URL).
async function serveMediaFile(req, res) {
    const kind = String(req.params.kind || "");
    const mediaId = Number(req.params.mediaId);
    if (!mediaId || !["image", "audio"].includes(kind)) {
        return res.status(400).json({ success: false, message: "Invalid media request." });
    }
    try {
        await ensureMediaColumns();
        const table = kind === "image" ? "images" : "audio";
        const [rows] = await db.query(
            `SELECT m.file_data, m.mime_type, w.status
             FROM ${table} m
             JOIN dictionary_words w ON w.id = m.word_id
             WHERE m.id = ? LIMIT 1`,
            [mediaId]
        );
        if (rows.length === 0 || !rows[0].file_data) {
            return res.status(404).json({ success: false, message: "Media not found." });
        }
        const parsed = parseDataUrl(rows[0].file_data);
        if (!parsed) {
            return res.status(500).json({ success: false, message: "Stored media is invalid." });
        }
        const buffer = Buffer.from(parsed.base64, "base64");
        res.setHeader("Content-Type", rows[0].mime_type || parsed.mimeType);
        res.setHeader("Content-Length", buffer.length);
        res.setHeader("Cache-Control", "public, max-age=86400");
        return res.send(buffer);
    } catch (error) {
        console.error("SERVE MEDIA ERROR:", error);
        return res.status(500).json({ success: false, message: "Failed to load media file." });
    }
}

module.exports = { listMedia, addMedia, deleteMedia, serveMediaFile, ensureMediaColumns };
