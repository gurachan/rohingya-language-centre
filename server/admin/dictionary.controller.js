// ============================================================
// Rohingya Language Centre
// Dictionary Admin Controller
// ============================================================

const db = require("../config/database");

const dictionaryModel =
    require("./dictionary.model");

const meaningModel =
    require("./meaning.model");

const { recordHistory } =
    require("./history");


// ============================================================
// GET ALL DICTIONARY WORDS
// ============================================================

async function getAllWords(req, res) {
    try {
        const words =
            await dictionaryModel.getAllWords();

        return res.json({
            success: true,
            total: words.length,
            words,
            data: words
        });

    } catch (error) {
        console.error(
            "GET ALL WORDS ERROR:",
            error
        );

        return res.status(500).json({
            success: false,
            message:
                "Failed to load dictionary words."
        });
    }
}


// ============================================================
// GET ONE DICTIONARY WORD
// ============================================================

async function getWord(req, res) {
    try {
        const wordId =
            Number(req.params.wordId);

        if (!wordId) {
            return res.status(400).json({
                success: false,
                message:
                    "Invalid dictionary word ID."
            });
        }

        const word =
            await dictionaryModel.getWordById(
                wordId
            );

        if (!word) {
            return res.status(404).json({
                success: false,
                message:
                    "Dictionary word not found."
            });
        }

        return res.json({
            success: true,
            word
        });

    } catch (error) {
        console.error(
            "GET DICTIONARY WORD ERROR:",
            error
        );

        return res.status(500).json({
            success: false,
            message:
                "Failed to load dictionary word."
        });
    }
}


// ============================================================
// ADD DICTIONARY WORD
//
// IMPORTANT:
// Part of speech does NOT belong here.
// It belongs to dictionary_meanings.
// ============================================================

async function addDictionary(req, res) {
    const {
        english_word,
        rohingya_hanifi_word,
        rohingya_latin_word,
        ipa_uk,
        ipa_us,
        category_id,
        status,
        meanings
    } = req.body;

    // --------------------------------------------------------
    // Validation
    // --------------------------------------------------------

    if (
        !english_word ||
        !String(english_word).trim()
    ) {
        return res.status(400).json({
            success: false,
            message:
                "English word is required."
        });
    }

    const connection =
        await db.getConnection();

    try {
        await connection.beginTransaction();

        // ----------------------------------------------------
        // Create dictionary word
        // ----------------------------------------------------

        const wordId =
            await dictionaryModel.addWord(
                connection,
                {
                    english_word,
                    rohingya_hanifi_word,
                    rohingya_latin_word,
                    ipa_uk,
                    ipa_us,
                    category_id,
                    status: "draft"
                }
            );

        // ----------------------------------------------------
        // Create meanings
        //
        // Part of speech belongs here.
        // ----------------------------------------------------

        if (Array.isArray(meanings)) {
            for (const meaning of meanings) {
                await meaningModel.addMeaning(
                    connection,
                    wordId,
                    meaning
                );
            }
        }

        // ----------------------------------------------------
        // Commit
        // ----------------------------------------------------

        await connection.commit();

        await recordHistory(wordId, req.user, "word_created",
            `Word created: ${english_word} (${status || "draft"})`);

        return res.json({
            success: true,
            message:
                "Dictionary word created successfully.",
            wordId
        });

    } catch (error) {
        await connection.rollback();

        console.error(
            "ADD DICTIONARY ERROR:",
            error
        );

        return res.status(500).json({
            success: false,
            message:
                "Failed to create dictionary word."
        });

    } finally {
        connection.release();
    }
}


// ============================================================
// UPDATE DICTIONARY WORD
//
// Updates the General information of an existing word.
//
// Part of speech does NOT belong here.
// It belongs to dictionary_meanings.
// ============================================================

async function updateDictionary(req, res) {
    const wordId =
        Number(req.params.wordId);

    // --------------------------------------------------------
    // Validate word ID
    // --------------------------------------------------------

    if (!wordId) {
        return res.status(400).json({
            success: false,
            message:
                "Invalid dictionary word ID."
        });
    }

    const {
        english_word,
        rohingya_hanifi_word,
        rohingya_latin_word,
        ipa_uk,
        ipa_us,
        category_id,
        status
    } = req.body;

    // --------------------------------------------------------
    // Validate English word
    // --------------------------------------------------------

    if (
        !english_word ||
        !String(english_word).trim()
    ) {
        return res.status(400).json({
            success: false,
            message:
                "English word is required."
        });
    }

    // --------------------------------------------------------
    // Validate status
    // --------------------------------------------------------

    const allowedStatuses = [
        "draft",
        "pending_review",
        "published",
        "archived"
    ];

    if (
        !status ||
        !allowedStatuses.includes(status)
    ) {
        return res.status(400).json({
            success: false,
            message:
                "A valid dictionary status is required."
        });
    }

    const connection =
        await db.getConnection();

    try {
        await connection.beginTransaction();

        // ----------------------------------------------------
        // Confirm dictionary word exists
        // ----------------------------------------------------

        const existingWord =
            await dictionaryModel.getWordById(
                wordId
            );

        if (!existingWord) {
            await connection.rollback();

            return res.status(404).json({
                success: false,
                message:
                    "Dictionary word not found."
            });
        }

        if (status !== existingWord.status) {
            await connection.rollback();
            return res.status(409).json({
                success: false,
                message: "Status changes use the review workflow buttons: Submit for review, then a different reviewer publishes."
            });
        }

        // ----------------------------------------------------
        // Preserve the existing Rohingya Hanifi word when
        // the frontend does not send that field.
        // ----------------------------------------------------

        const updatedHanifiWord =
            Object.prototype.hasOwnProperty.call(
                req.body,
                "rohingya_hanifi_word"
            )
                ? (
                    rohingya_hanifi_word
                        ? String(
                            rohingya_hanifi_word
                        ).trim()
                        : null
                )
                : existingWord.rohingya_hanifi_word;

        // ----------------------------------------------------
        // Update dictionary word
        // ----------------------------------------------------

        const affectedRows =
            await dictionaryModel.updateWord(
                connection,
                wordId,
                {
                    english_word:
                        String(
                            english_word
                        ).trim(),

                    rohingya_hanifi_word:
                        updatedHanifiWord,

                    rohingya_latin_word:
                        rohingya_latin_word
                            ? String(rohingya_latin_word).trim()
                            : null,

                    ipa_uk:
                        ipa_uk
                            ? String(
                                ipa_uk
                            ).trim()
                            : null,

                    ipa_us:
                        ipa_us
                            ? String(
                                ipa_us
                            ).trim()
                            : null,

                    category_id:
                        category_id
                            ? Number(category_id)
                            : null,

                    status
                }
            );

        if (!affectedRows) {
            await connection.rollback();

            return res.status(400).json({
                success: false,
                message:
                    "Dictionary word was not updated."
            });
        }

        // ----------------------------------------------------
        // Commit
        // ----------------------------------------------------

        await connection.commit();

        try { await ensureWorkflowColumns(); await db.query("UPDATE dictionary_words SET last_edited_by = ? WHERE id = ?", [req.user.id, wordId]); } catch (e) {}
        await recordHistory(wordId, req.user, "word_updated",
            `Word updated: ${english_word} (${status})`);

        return res.json({
            success: true,
            message:
                "Dictionary word updated successfully.",
            wordId
        });

    } catch (error) {
        await connection.rollback();

        console.error(
            "UPDATE DICTIONARY ERROR:",
            error
        );

        return res.status(500).json({
            success: false,
            message:
                "Failed to update dictionary word."
        });

    } finally {
        connection.release();
    }
}


// ============================================================
// ADD MEANING TO EXISTING WORD
//
// Part of speech belongs to the meaning.
// ============================================================

async function addMeaning(req, res) {
    const wordId =
        Number(req.params.wordId);

    // --------------------------------------------------------
    // Validate word ID
    // --------------------------------------------------------

    if (!wordId) {
        return res.status(400).json({
            success: false,
            message:
                "Invalid dictionary word ID."
        });
    }

    const {
        meaning_order,
        part_of_speech,
        english_definition,
        hanifi_meaning,
        latin_meaning,
        examples
    } = req.body;

    // --------------------------------------------------------
    // Validate meaning
    // --------------------------------------------------------

    if (!part_of_speech) {
        return res.status(400).json({
            success: false,
            message:
                "Part of speech is required for the meaning."
        });
    }

    if (
        !english_definition ||
        !String(
            english_definition
        ).trim()
    ) {
        return res.status(400).json({
            success: false,
            message:
                "English definition is required."
        });
    }


    const connection =
        await db.getConnection();

    try {
        await connection.beginTransaction();

        // ----------------------------------------------------
        // Confirm dictionary word exists
        // ----------------------------------------------------

        const [words] =
            await connection.query(
                `
                SELECT id
                FROM dictionary_words
                WHERE id = ?
                LIMIT 1
                `,
                [wordId]
            );

        if (words.length === 0) {
            await connection.rollback();

            return res.status(404).json({
                success: false,
                message:
                    "Dictionary word not found."
            });
        }

        // ----------------------------------------------------
        // Prepare meaning data
        // ----------------------------------------------------

        const meaningData = {
            meaning_order:
                Number(meaning_order) || 1,

            part_of_speech:
                part_of_speech,

            english_definition:
                String(
                    english_definition
                ).trim(),

            hanifi_meaning: String(hanifi_meaning || "").trim(),
            latin_meaning: String(latin_meaning || "").trim(),

            examples:
                Array.isArray(examples)
                    ? examples
                    : []
        };

        // ----------------------------------------------------
        // Create meaning
        // ----------------------------------------------------

        const meaningId =
            await meaningModel.addMeaning(
                connection,
                wordId,
                meaningData
            );

        // ----------------------------------------------------
        // Commit
        // ----------------------------------------------------

        await connection.commit();

        await recordHistory(wordId, req.user, "meaning_added",
            `Meaning added (${part_of_speech}): ${String(english_definition).trim()}`);

        return res.json({
            success: true,
            message:
                "Dictionary meaning created successfully.",
            meaningId
        });

    } catch (error) {
        await connection.rollback();

        console.error(
            "ADD MEANING ERROR:",
            error
        );

        return res.status(500).json({
            success: false,
            message:
                "Failed to create dictionary meaning."
        });

    } finally {
        connection.release();
    }
}


// ============================================================
// GET MEANINGS FOR A WORD
// ============================================================

async function getMeanings(req, res) {
    const wordId =
        Number(req.params.wordId);

    if (!wordId) {
        return res.status(400).json({
            success: false,
            message:
                "Invalid dictionary word ID."
        });
    }

    try {
        const meanings =
            await meaningModel.getMeaningsByWordId(
                wordId
            );

        return res.json({
            success: true,
            total: meanings.length,
            meanings
        });

    } catch (error) {
        console.error(
            "GET MEANINGS ERROR:",
            error
        );

        return res.status(500).json({
            success: false,
            message:
                "Failed to load dictionary meanings."
        });
    }
}


// ============================================================
// SEARCH DICTIONARY
//
// type:
//     english
//     rohingya_hanifi
//
// Latin/Roman Rohingya is NOT supported.
// ============================================================

async function searchDictionary(req, res) {
    try {
        const query =
            String(
                req.query.q || ""
            ).trim();

        const type =
            req.query.type ===
            "rohingya_hanifi"
                ? "rohingya_hanifi"
                : "english";

        if (!query) {
            const words =
                await dictionaryModel.getAllWords();

            return res.json({
                success: true,
                total: words.length,
                words,
                data: words
            });
        }

        const words =
            await dictionaryModel.searchWords(
                query,
                type
            );

        return res.json({
            success: true,
            total: words.length,
            words,
            data: words
        });

    } catch (error) {
        console.error(
            "SEARCH DICTIONARY ERROR:",
            error
        );

        return res.status(500).json({
            success: false,
            message:
                "Dictionary search failed."
        });
    }
}


// ============================================================
// EXPORT
// ============================================================

async function updateMeaning(req, res) {
    const meaningId = Number(req.params.meaningId);
    const { meaning_order, part_of_speech, english_definition, hanifi_meaning, latin_meaning, examples } = req.body;
    if (!meaningId || !part_of_speech || !english_definition) {
        return res.status(400).json({ success:false, message:"Meaning fields are required." });
    }
    const connection = await db.getConnection();
    try {
        const rows = await meaningModel.updateMeaning(connection, meaningId, {
            meaning_order, part_of_speech,
            english_definition: String(english_definition).trim(),
            hanifi_meaning: String(hanifi_meaning || "").trim(),
            latin_meaning: String(latin_meaning || "").trim(),
            examples: Array.isArray(examples) ? examples : []
        });
        if (!rows) return res.status(404).json({ success:false, message:"Meaning not found." });
        await recordHistory(Number(req.params.wordId), req.user, "meaning_updated",
            `Meaning updated (${part_of_speech}): ${String(english_definition).trim()}`);
        return res.json({ success:true, message:"Meaning updated successfully.", meaningId });
    } catch (error) {
        console.error("UPDATE MEANING ERROR:", error.sqlMessage || error.message);
        return res.status(500).json({ success:false, message:"Unable to update meaning." });
    } finally { connection.release(); }
}

// ============================================================
// BULK CREATE DRAFT WORDS (serial batches from the RLC word list)
// Skips words that already exist. Rohingya Hanifi/Latin stay blank
// for the team to fill and check before publishing.
// ============================================================
async function bulkCreateDrafts(req, res) {
    const words = Array.isArray(req.body && req.body.words) ? req.body.words : [];
    if (!words.length || words.length > 100) {
        return res.status(400).json({ success:false, message:"Send 1 to 100 words per batch." });
    }
    const relTables = { synonyms:["synonyms","synonym"], antonyms:["antonyms","antonym"],
        related_words:["related_words","related_word"], derived_words:["derived_words","derived_word"],
        word_forms:["word_forms","word_form"] };
    const created = [], skipped = [], failed = [];
    for (const item of words) {
        const english = String(item.english_word || "").trim();
        if (!english) continue;
        const connection = await db.getConnection();
        try {
            const [existing] = await connection.query(
                "SELECT id FROM dictionary_words WHERE LOWER(english_word)=LOWER(?) LIMIT 1", [english]);
            if (existing.length) { skipped.push(english); connection.release(); continue; }
            await connection.beginTransaction();
            const wordId = await dictionaryModel.addWord(connection, {
                english_word: english, rohingya_hanifi_word:"", rohingya_latin_word:"",
                ipa_uk: item.ipa_uk || "", ipa_us: item.ipa_us || "",
                category_id: item.category_id || null, status:"draft" });
            const meanings = Array.isArray(item.meanings) ? item.meanings : [];
            let order = 1;
            for (const m of meanings) {
                if (!m.part_of_speech || !m.english_definition) continue;
                await meaningModel.addMeaning(connection, wordId, {
                    meaning_order: order++, part_of_speech: m.part_of_speech,
                    english_definition: String(m.english_definition).trim(),
                    hanifi_meaning:"", latin_meaning:"",
                    examples: m.english_example ? [{ english_example:String(m.english_example).trim(), hanifi_example:"" }] : []
                });
            }
            for (const [key,[table,column]] of Object.entries(relTables)) {
                const values = Array.isArray(item[key]) ? item[key] : [];
                for (const v of values.slice(0,12)) {
                    const val = String(v||"").trim();
                    if (!val) continue;
                    const [dup] = await connection.query(
                        `SELECT id FROM ${table} WHERE word_id=? AND LOWER(${column})=LOWER(?) LIMIT 1`, [wordId,val]);
                    if (!dup.length) await connection.query(
                        `INSERT INTO ${table} (word_id, ${column}) VALUES (?,?)`, [wordId,val]);
                }
            }
            await connection.commit();
            await recordHistory(wordId, req.user, "word_created", `Draft created by bulk import: ${english}`);
            created.push(english);
        } catch (error) {
            try { await connection.rollback(); } catch(e) {}
            console.error("BULK DRAFT ERROR", english, error.sqlMessage || error.message);
            failed.push(english);
        } finally { connection.release(); }
    }
    return res.json({ success:true, created, skipped, failed,
        message:`Created ${created.length} drafts, skipped ${skipped.length} existing, failed ${failed.length}.` });
}


// Review workflow columns, added on demand for existing databases.
let workflowReady = null;
function ensureWorkflowColumns() {
    if (!workflowReady) {
        workflowReady = (async () => {
            for (const col of ["submitted_by INT NULL","submitted_at TIMESTAMP NULL",
                "last_edited_by INT NULL","published_by INT NULL","published_at TIMESTAMP NULL"]) {
                try { await db.query(`ALTER TABLE dictionary_words ADD COLUMN ${col}`); }
                catch (e) { if (!/Duplicate column/i.test(e.message)) throw e; }
            }
        })().catch(e => { workflowReady = null; throw e; });
    }
    return workflowReady;
}

// draft -> pending_review (submit) -> published (different reviewer).
// Owner may override the different-reviewer rule only with override:true,
// which is recorded in history.
async function transitionWord(req, res) {
    const wordId = Number(req.params.wordId);
    const action = String((req.body || {}).action || "");
    const override = (req.body || {}).override === true;
    if (!wordId || !["submit","publish","return_to_draft","archive"].includes(action)) {
        return res.status(400).json({ success:false, message:"Valid word and action (submit, publish, return_to_draft, archive) are required." });
    }
    try {
        await ensureWorkflowColumns();
        const [rows] = await db.query(
            "SELECT id, english_word, status, submitted_by, last_edited_by, created_by FROM dictionary_words WHERE id = ? LIMIT 1", [wordId]);
        if (!rows.length) return res.status(404).json({ success:false, message:"Dictionary word not found." });
        const word = rows[0];
        if (action === "submit") {
            if (word.status !== "draft") return res.status(409).json({ success:false, message:`Only a draft can be submitted for review (current: ${word.status}).` });
            await db.query("UPDATE dictionary_words SET status='pending_review', submitted_by=?, submitted_at=NOW() WHERE id=?", [req.user.id, wordId]);
            await recordHistory(wordId, req.user, "submitted_for_review", `Submitted for review: ${word.english_word}`);
            return res.json({ success:true, status:"pending_review", message:"Submitted for review. A different team member must publish it." });
        }
        if (action === "return_to_draft") {
            if (word.status !== "pending_review") return res.status(409).json({ success:false, message:"Only a word pending review can be returned to draft." });
            await db.query("UPDATE dictionary_words SET status='draft' WHERE id=?", [wordId]);
            await recordHistory(wordId, req.user, "returned_to_draft", `Returned to draft: ${word.english_word}`);
            return res.json({ success:true, status:"draft", message:"Returned to draft." });
        }
        if (action === "archive") {
            await db.query("UPDATE dictionary_words SET status='archived' WHERE id=?", [wordId]);
            await recordHistory(wordId, req.user, "archived", `Archived: ${word.english_word}`);
            return res.json({ success:true, status:"archived", message:"Archived." });
        }
        // publish
        if (word.status !== "pending_review") {
            return res.status(409).json({ success:false, message:"Only a word pending review can be published. Submit it for review first." });
        }
        const samePerson = [word.submitted_by, word.last_edited_by].filter(Boolean).includes(req.user.id);
        if (samePerson && !(override && req.user.role === "owner")) {
            return res.status(403).json({ success:false, code:"same_reviewer",
                message:"You submitted or last edited this word, so a different reviewer must publish it. The owner may override explicitly." });
        }
        await db.query("UPDATE dictionary_words SET status='published', published_by=?, published_at=NOW() WHERE id=?", [req.user.id, wordId]);
        await recordHistory(wordId, req.user, samePerson ? "published_owner_override" : "published",
            samePerson ? `Published by owner override (same submitter/editor): ${word.english_word}` : `Published after review: ${word.english_word}`);
        return res.json({ success:true, status:"published", message: samePerson ? "Published with owner override (recorded in history)." : "Published." });
    } catch (error) {
        console.error("TRANSITION ERROR:", error);
        return res.status(500).json({ success:false, message:"Failed to change word status." });
    }
}


async function deleteMeaning(req, res) {
    const wordId = Number(req.params.wordId);
    const meaningId = Number(req.params.meaningId);
    if (!wordId || !meaningId) {
        return res.status(400).json({ success:false, message:"Valid word and meaning IDs are required." });
    }
    try {
        const [rows] = await db.query(
            "SELECT id, part_of_speech, english_definition FROM dictionary_meanings WHERE id = ? AND word_id = ? LIMIT 1",
            [meaningId, wordId]);
        if (!rows.length) return res.status(404).json({ success:false, message:"Meaning not found for this word." });
        try { await db.query("DELETE FROM examples WHERE meaning_id = ?", [meaningId]); } catch (e) {}
        try { await db.query("UPDATE audio SET meaning_id = NULL WHERE meaning_id = ?", [meaningId]); } catch (e) {}
        await db.query("DELETE FROM dictionary_meanings WHERE id = ? AND word_id = ?", [meaningId, wordId]);
        try { await ensureWorkflowColumns(); await db.query("UPDATE dictionary_words SET last_edited_by = ? WHERE id = ?", [req.user.id, wordId]); } catch (e) {}
        await recordHistory(wordId, req.user, "meaning_deleted",
            `Meaning deleted (${rows[0].part_of_speech}): ${rows[0].english_definition}`);
        return res.json({ success:true, message:"Meaning deleted." });
    } catch (error) {
        console.error("DELETE MEANING ERROR:", error);
        return res.status(500).json({ success:false, message:"Failed to delete meaning." });
    }
}

module.exports = {
    updateMeaning,
    getAllWords,
    getWord,
    addDictionary,
    updateDictionary,
    addMeaning,
    getMeanings,
    searchDictionary,
    bulkCreateDrafts,
    transitionWord,
    ensureWorkflowColumns,
    deleteMeaning
};