// ============================================================
// Rohingya Language Centre
// Dictionary Meaning Model
// ============================================================

const db = require("../config/database");
const exampleModel = require("./example.model");
const { ensureAudioColumns } = require("../models/audio-columns");


// ============================================================
// ADD MEANING
// ============================================================

async function addMeaning(
    connection,
    wordId,
    meaning
) {
    const meaningOrder =
        Number(meaning.meaning_order) || 1;

    const partOfSpeech =
        String(
            meaning.part_of_speech || ""
        ).trim();

    const englishDefinition =
        String(
            meaning.english_definition || ""
        ).trim();

    const rohingyaHanifiMeaning =
        String(
            meaning.hanifi_meaning || ""
        ).trim();
    const rohingyaLatinMeaning = String(meaning.latin_meaning || "").trim();
    await ensureAudioColumns();

    // --------------------------------------------------------
    // Validation
    // --------------------------------------------------------

    if (!wordId) {
        throw new Error(
            "Dictionary word ID is required."
        );
    }

    if (!partOfSpeech) {
        throw new Error(
            "Part of speech is required."
        );
    }

    if (!englishDefinition) {
        throw new Error(
            "English definition is required."
        );
    }

    if (!rohingyaHanifiMeaning) {
        throw new Error(
            "Rohingya Hanifi meaning is required."
        );
    }

    // --------------------------------------------------------
    // Insert meaning
    // --------------------------------------------------------

    const [result] =
        await connection.query(
            `
            INSERT INTO dictionary_meanings
            (
                word_id,
                meaning_order,
                part_of_speech,
                english_definition,
                hanifi_meaning,
                latin_meaning
            )
            VALUES (?, ?, ?, ?, ?, ?)
            `,
            [
                wordId,
                meaningOrder,
                partOfSpeech,
                englishDefinition,
                rohingyaHanifiMeaning,
                rohingyaLatinMeaning || null
            ]
        );

    const meaningId =
        result.insertId;

    // --------------------------------------------------------
    // Add examples
    // --------------------------------------------------------

    if (
        Array.isArray(meaning.examples) &&
        meaning.examples.length > 0
    ) {
        for (
            const example
            of meaning.examples
        ) {
            await exampleModel.addExample(
                connection,
                meaningId,
                example
            );
        }
    }

    return meaningId;
}


// ============================================================
// GET MEANINGS BY WORD ID
// ============================================================

async function getMeaningsByWordId(
    wordId
) {
    await ensureAudioColumns();
    if (!wordId) {
        return [];
    }

    const [rows] =
        await db.query(
            `
            SELECT
                id,
                word_id,
                meaning_order,
                part_of_speech,
                english_definition,
                hanifi_meaning,
                latin_meaning,
                (SELECT english_example FROM examples WHERE meaning_id = dictionary_meanings.id ORDER BY id ASC LIMIT 1) AS english_example,
                (SELECT hanifi_example FROM examples WHERE meaning_id = dictionary_meanings.id ORDER BY id ASC LIMIT 1) AS hanifi_example,
                created_at,
                updated_at
            FROM dictionary_meanings
            WHERE word_id = ?
            ORDER BY
                meaning_order ASC,
                id ASC
            `,
            [wordId]
        );

    return rows;
}


// ============================================================
// GET ONE MEANING
// ============================================================

async function getMeaningById(
    meaningId
) {
    await ensureAudioColumns();
    if (!meaningId) {
        return null;
    }

    const [rows] =
        await db.query(
            `
            SELECT
                id,
                word_id,
                meaning_order,
                part_of_speech,
                english_definition,
                hanifi_meaning,
                latin_meaning,
                created_at,
                updated_at
            FROM dictionary_meanings
            WHERE id = ?
            LIMIT 1
            `,
            [meaningId]
        );

    return rows[0] || null;
}


// ============================================================
// EXPORT
// ============================================================

async function updateMeaning(connection, meaningId, meaning) {
    await ensureAudioColumns();
    const [result] = await connection.query(
        `UPDATE dictionary_meanings
         SET meaning_order=?, part_of_speech=?, english_definition=?, hanifi_meaning=?, latin_meaning=?
         WHERE id=?`,
        [Number(meaning.meaning_order)||1, meaning.part_of_speech,
         meaning.english_definition, meaning.hanifi_meaning, meaning.latin_meaning || null, meaningId]
    );
    const examples = Array.isArray(meaning.examples) ? meaning.examples : [];
    const example = examples[0] || {};
    const englishExample = String(example.english_example || "").trim();
    const hanifiExample = String(example.hanifi_example || "").trim();
    const [existing] = await connection.query(
        "SELECT id FROM examples WHERE meaning_id = ? ORDER BY id ASC", [meaningId]);
    if (englishExample || hanifiExample) {
        if (existing.length) {
            await connection.query(
                "UPDATE examples SET english_example=?, hanifi_example=? WHERE id=?",
                [englishExample, hanifiExample, existing[0].id]);
            // Remove duplicate example rows for this meaning, keeping the first.
            for (const extra of existing.slice(1)) {
                await connection.query("DELETE FROM examples WHERE id=?", [extra.id]);
            }
        } else {
            await exampleModel.addExample(connection, meaningId,
                { english_example: englishExample, hanifi_example: hanifiExample });
        }
    } else if (existing.length) {
        await connection.query("DELETE FROM examples WHERE meaning_id=?", [meaningId]);
    }
    return result.affectedRows;
}

module.exports = {
    addMeaning,
    updateMeaning,
    getMeaningsByWordId,
    getMeaningById
};