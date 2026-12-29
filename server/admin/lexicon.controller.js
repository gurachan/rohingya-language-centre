// Licensed lexicon import: RohingyaLanguage.org
// Rohingya Hanifi-Rohingyalish-English Lexicon, CC BY 4.0.
// Rows land in a staging table as "pending". Nothing is published
// automatically: a team member reviews each row, and approval only
// creates/updates a DRAFT dictionary entry for further editing.
const db = require("../config/database");
const { recordHistory } = require("./history");

const SHARDS = [0, 1, 2, 3].map(
    (i) => `https://huggingface.co/datasets/rohingyalanguage/rohingya-hanifi-rohingyalish-english/resolve/main/data/train-0000${i}-of-00004.jsonl`
);
const SOURCE = "rohingyalanguage-lexicon";
const ATTRIBUTION = "RohingyaLanguage.org lexicon (CC BY 4.0)";

let tableReady = null;
function ensureTable() {
    if (!tableReady) {
        tableReady = db.query(`
            CREATE TABLE IF NOT EXISTS lexicon_imports (
                id INT AUTO_INCREMENT PRIMARY KEY,
                source VARCHAR(100) NOT NULL,
                source_id INT NOT NULL,
                english VARCHAR(255) NOT NULL,
                rohingyalish VARCHAR(255) NOT NULL,
                hanifi VARCHAR(255) NOT NULL,
                part_of_speech VARCHAR(50) NULL,
                source_url VARCHAR(500) NULL,
                status ENUM('pending','approved','rejected') DEFAULT 'pending',
                reviewed_by VARCHAR(255) NULL,
                reviewed_at TIMESTAMP NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                UNIQUE KEY uq_lexicon_source (source, source_id),
                INDEX idx_lexicon_status (status, english)
            )
        `).catch((error) => { tableReady = null; throw error; });
    }
    return tableReady;
}

// Import runs in small chunks (one request per 1,000 rows) so free
// serverless hosting does not time out. The admin page calls this
// repeatedly with the next shard/offset until every shard is done.
// INSERT IGNORE makes every chunk safe to repeat.
const CHUNK_SIZE = 1000;

async function importSource(req, res) {
    try {
        await ensureTable();
        const shard = Number(req.body && req.body.shard) || 0;
        const offset = Math.max(0, Number(req.body && req.body.offset) || 0);
        if (!Number.isInteger(shard) || shard < 0 || shard >= SHARDS.length) {
            return res.status(400).json({ success: false, message: "Invalid lexicon shard." });
        }
        const response = await fetch(SHARDS[shard]);
        if (!response.ok) throw new Error(`Dataset download failed (${response.status}).`);
        const text = await response.text();
        const rows = text.split("\n").filter(Boolean).map((line) => JSON.parse(line));
        const chunk = rows.slice(offset, offset + CHUNK_SIZE);
        for (let i = 0; i < chunk.length; i += 500) {
            const batch = chunk.slice(i, i + 500);
            const values = batch.map(() => "(?,?,?,?,?,?,?)").join(",");
            const params = [];
            for (const r of batch) {
                params.push(SOURCE, r.id, r.english, r.rohingyalish, r.hanifi,
                    r.part_of_speech || null, r.source_url || null);
            }
            await db.query(
                `INSERT IGNORE INTO lexicon_imports
                 (source, source_id, english, rohingyalish, hanifi, part_of_speech, source_url)
                 VALUES ${values}`,
                params
            );
        }
        const nextOffset = offset + chunk.length;
        const shardDone = nextOffset >= rows.length;
        const [[counts]] = await db.query(
            `SELECT COUNT(*) AS total,
                    SUM(status='pending') AS pending,
                    SUM(status='approved') AS approved,
                    SUM(status='rejected') AS rejected
             FROM lexicon_imports WHERE source = ?`, [SOURCE]
        );
        return res.json({
            success: true,
            message: shardDone && shard === SHARDS.length - 1
                ? "Lexicon import complete. All rows are in the review queue as pending. Nothing was published."
                : "Importing lexicon rows into the review queue. Nothing is published.",
            shard,
            shard_total: rows.length,
            next_offset: nextOffset,
            shard_done: shardDone,
            all_done: shardDone && shard === SHARDS.length - 1,
            counts
        });
    } catch (error) {
        console.error("LEXICON IMPORT ERROR:", error);
        return res.status(500).json({ success: false, message: "Lexicon import failed: " + error.message });
    }
}

async function listImports(req, res) {
    try {
        await ensureTable();
        const status = ["pending", "approved", "rejected"].includes(req.query.status)
            ? req.query.status : "pending";
        const q = String(req.query.q || "").trim();
        const page = Math.max(1, Number(req.query.page) || 1);
        const limit = 50;
        const offset = (page - 1) * limit;
        const where = q
            ? "WHERE source = ? AND status = ? AND (english LIKE ? OR rohingyalish LIKE ? OR hanifi LIKE ?)"
            : "WHERE source = ? AND status = ?";
        const params = q
            ? [SOURCE, status, `%${q}%`, `%${q}%`, `%${q}%`]
            : [SOURCE, status];
        const [rows] = await db.query(
            `SELECT * FROM lexicon_imports ${where} ORDER BY english ASC, id ASC LIMIT ? OFFSET ?`,
            [...params, limit, offset]
        );
        const [[counts]] = await db.query(
            `SELECT COUNT(*) AS total,
                    SUM(status='pending') AS pending,
                    SUM(status='approved') AS approved,
                    SUM(status='rejected') AS rejected
             FROM lexicon_imports WHERE source = ?`, [SOURCE]
        );
        return res.json({ success: true, rows, counts, page });
    } catch (error) {
        console.error("LEXICON LIST ERROR:", error);
        return res.status(500).json({ success: false, message: "Failed to load lexicon review queue." });
    }
}

const POS_MAP = {
    n: "noun", v: "verb", adj: "adjective", adv: "adverb",
    pron: "pronoun", prep: "preposition", conj: "conjunction",
    interj: "interjection", phrase: "phrase"
};
function mapPos(raw) {
    const first = String(raw || "").trim().toLowerCase().split(/[\s.]+/)[0];
    return POS_MAP[first] || "noun";
}
function slugify(text) {
    return String(text).toLowerCase().trim()
        .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "word";
}

async function approveImport(req, res) {
    const id = Number(req.params.id);
    try {
        await ensureTable();
        const [rows] = await db.query(
            "SELECT * FROM lexicon_imports WHERE id = ? AND source = ? LIMIT 1", [id, SOURCE]
        );
        if (!rows.length) return res.status(404).json({ success: false, message: "Lexicon row not found." });
        const row = rows[0];
        if (row.status === "approved") {
            return res.json({ success: true, message: "Already approved." });
        }
        const [existing] = await db.query(
            "SELECT id, status FROM dictionary_words WHERE LOWER(english_word) = LOWER(?) LIMIT 1",
            [row.english]
        );
        // Never add an unverified imported meaning to a published entry:
        // it would become public without review. The row stays pending
        // so the team can compare it with the published entry manually.
        if (existing.length && existing[0].status === "published") {
            return res.status(409).json({
                success: false,
                message: `"${row.english}" is already published, so this imported row was not added to it. ` +
                    "Compare the spelling in the Dictionary Editor, then reject this row if the published entry is correct."
            });
        }
        let wordId;
        let created = false;
        if (existing.length) {
            wordId = existing[0].id;
        } else {
            let slug = slugify(row.english);
            const [slugRows] = await db.query(
                "SELECT id FROM dictionary_words WHERE slug = ? LIMIT 1", [slug]
            );
            if (slugRows.length) slug = `${slug}-${row.source_id}`;
            const [result] = await db.query(
                `INSERT INTO dictionary_words
                 (english_word, rohingya_hanifi_word, rohingya_latin_word, slug, status, created_by)
                 VALUES (?, ?, ?, ?, 'draft', ?)`,
                [row.english, row.hanifi, row.rohingyalish, slug, req.user.id]
            );
            wordId = result.insertId;
            created = true;
        }
        const [meanings] = await db.query(
            "SELECT id FROM dictionary_meanings WHERE word_id = ? AND hanifi_meaning = ? LIMIT 1",
            [wordId, row.hanifi]
        );
        if (!meanings.length) {
            const [[{ nextOrder }]] = await db.query(
                "SELECT COALESCE(MAX(meaning_order),0)+1 AS nextOrder FROM dictionary_meanings WHERE word_id = ?",
                [wordId]
            );
            await db.query(
                `INSERT INTO dictionary_meanings
                 (word_id, meaning_order, part_of_speech, english_definition, hanifi_meaning)
                 VALUES (?, ?, ?, ?, ?)`,
                [wordId, nextOrder, mapPos(row.part_of_speech),
                 `Imported from ${ATTRIBUTION}. Needs native-speaker review before publishing.`,
                 row.hanifi]
            );
        }
        await db.query(
            "UPDATE lexicon_imports SET status='approved', reviewed_by=?, reviewed_at=NOW() WHERE id=?",
            [req.user.full_name, id]
        );
        await recordHistory(wordId, req.user, "Lexicon word approved",
            `${row.english} — ${row.rohingyalish} — ${row.hanifi} (${ATTRIBUTION})`);
        return res.json({
            success: true,
            message: created
                ? `Draft entry created for "${row.english}". Edit and review it in the Dictionary Editor before publishing.`
                : `Added to existing entry "${row.english}" as a meaning/variant for review. It was not published automatically.`,
            word_id: wordId
        });
    } catch (error) {
        console.error("LEXICON APPROVE ERROR:", error);
        return res.status(500).json({ success: false, message: "Failed to approve lexicon row." });
    }
}

async function rejectImport(req, res) {
    const id = Number(req.params.id);
    try {
        await ensureTable();
        await db.query(
            "UPDATE lexicon_imports SET status='rejected', reviewed_by=?, reviewed_at=NOW() WHERE id=? AND source=?",
            [req.user.full_name, id, SOURCE]
        );
        return res.json({ success: true, message: "Lexicon row rejected." });
    } catch (error) {
        console.error("LEXICON REJECT ERROR:", error);
        return res.status(500).json({ success: false, message: "Failed to reject lexicon row." });
    }
}

// Delete every pending row for this source. Approved and rejected rows
// are kept, and dictionary entries are never touched.
async function deletePending(req, res) {
    try {
        await ensureTable();
        const [result] = await db.query(
            "DELETE FROM lexicon_imports WHERE source = ? AND status = 'pending'",
            [SOURCE]
        );
        const [[counts]] = await db.query(
            `SELECT COUNT(*) AS total,
                    SUM(status='pending') AS pending,
                    SUM(status='approved') AS approved,
                    SUM(status='rejected') AS rejected
             FROM lexicon_imports WHERE source = ?`, [SOURCE]
        );
        return res.json({
            success: true,
            message: `Deleted ${result.affectedRows} pending lexicon words from the review queue.`,
            deleted: result.affectedRows,
            counts
        });
    } catch (error) {
        console.error("LEXICON DELETE PENDING ERROR:", error);
        return res.status(500).json({ success: false, message: "Failed to delete pending lexicon words." });
    }
}

module.exports = { importSource, listImports, approveImport, rejectImport, deletePending };
