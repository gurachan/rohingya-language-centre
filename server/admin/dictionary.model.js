 const db = require("../config/database");

async function ensureCategories(connection) {
    await connection.query(
        `INSERT IGNORE INTO categories (id, name, description) VALUES
         (7, 'Daily Life', 'Everyday life'),
         (8, 'Actions', 'Actions and verbs'),
         (9, 'Family', 'Family and people')`
    );
}

// ============================================================
// GET ALL DICTIONARY WORDS
// ============================================================

async function getAllWords() {
    const [rows] = await db.query(`
        SELECT
            id,
            english_word,
            rohingya_hanifi_word,
            rohingya_latin_word,
            slug,
            ipa_uk,
            ipa_us,
            category_id,
            status,
            created_at,
            updated_at
        FROM dictionary_words
        ORDER BY english_word ASC
    `);

    return rows;
}


// ============================================================
// GET ONE DICTIONARY WORD
// ============================================================

async function getWordById(wordId) {
    const [rows] = await db.query(
        `
        SELECT
            id,
            english_word,
            rohingya_hanifi_word,
            rohingya_latin_word,
            slug,
            ipa_uk,
            ipa_us,
            category_id,
            status,
            created_at,
            updated_at
        FROM dictionary_words
        WHERE id = ?
        LIMIT 1
        `,
        [wordId]
    );

    return rows[0] || null;
}


// ============================================================
// ADD NEW DICTIONARY WORD
// ============================================================

async function addWord(connection, word) {
    const englishWord =
        String(word.english_word || "").trim();

    const rohingyaHanifiWord =
        String(
            word.rohingya_hanifi_word || ""
        ).trim();

    if (!englishWord) {
        throw new Error(
            "English word is required."
        );
    }

    const slug = englishWord
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");

    await ensureCategories(connection);
    const [result] = await connection.query(
        `
        INSERT INTO dictionary_words
        (
            english_word,
            rohingya_hanifi_word,
            rohingya_latin_word,
            slug,
            ipa_uk,
            ipa_us,
            category_id,
            status
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `,
        [
            englishWord,
            rohingyaHanifiWord || null,
            String(word.rohingya_latin_word || "").trim() || null,
            slug,
            word.ipa_uk || null,
            word.ipa_us || null,
            word.category_id || null,
            word.status || "draft"
        ]
    );

    return result.insertId;
}


// ============================================================
// UPDATE DICTIONARY WORD
// ============================================================

async function updateWord(
    connection,
    wordId,
    word
) {
    const englishWord =
        String(word.english_word || "").trim();

    const rohingyaHanifiWord =
        String(
            word.rohingya_hanifi_word || ""
        ).trim();

    if (!englishWord) {
        throw new Error(
            "English word is required."
        );
    }

    const slug = englishWord
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");

    await ensureCategories(connection);
    const [result] = await connection.query(
        `
        UPDATE dictionary_words
        SET
            english_word = ?,
            rohingya_hanifi_word = COALESCE(?, rohingya_hanifi_word),
            rohingya_latin_word = COALESCE(?, rohingya_latin_word),
            slug = ?,
            ipa_uk = ?,
            ipa_us = ?,
            category_id = ?,
            status = ?
        WHERE id = ?
        `,
        [
            englishWord,
            rohingyaHanifiWord || null,
            String(word.rohingya_latin_word || "").trim() || null,
            slug,
            word.ipa_uk || null,
            word.ipa_us || null,
            word.category_id || null,
            word.status || "draft",
            wordId
        ]
    );

    return result.affectedRows;
}


// ============================================================
// DELETE DICTIONARY WORD
// ============================================================

async function deleteWord(
    connection,
    wordId
) {
    const [result] = await connection.query(
        `
        DELETE FROM dictionary_words
        WHERE id = ?
        `,
        [wordId]
    );

    return result.affectedRows;
}


// ============================================================
// SEARCH DICTIONARY WORDS
//
// English search:
//     Searches english_word
//
// Rohingya Hanifi search:
//     Searches rohingya_hanifi_word
//
// Latin/Roman Rohingya search uses rohingya_latin_word (migration 011).
// ============================================================

async function searchWords(
    query,
    type = "english"
) {
    const searchQuery =
        String(query || "").trim();

    if (!searchQuery) {
        return getAllWords();
    }

    if (type === "rohingya_hanifi") {
        const [rows] = await db.query(
            `
            SELECT
                id,
                english_word,
                rohingya_hanifi_word,
                slug,
                ipa_uk,
                ipa_us,
                category_id,
                status,
                created_at,
                updated_at
            FROM dictionary_words
            WHERE rohingya_hanifi_word LIKE ?
            ORDER BY rohingya_hanifi_word ASC
            `,
            [`%${searchQuery}%`]
        );

        return rows;
    }

    if (type === "rohingya_latin") {
        const [rows] = await db.query(
            `
            SELECT
                id,
                english_word,
                rohingya_hanifi_word,
                rohingya_latin_word,
                slug,
                ipa_uk,
                ipa_us,
                category_id,
                status,
                created_at,
                updated_at
            FROM dictionary_words
            WHERE rohingya_latin_word LIKE ?
            ORDER BY rohingya_latin_word ASC
            `,
            [`%${searchQuery}%`]
        );

        return rows;
    }

    const [rows] = await db.query(
        `
        SELECT
            id,
            english_word,
            rohingya_hanifi_word,
            rohingya_latin_word,
            slug,
            ipa_uk,
            ipa_us,
            category_id,
            status,
            created_at,
            updated_at
        FROM dictionary_words
        WHERE english_word LIKE ?
        ORDER BY english_word ASC
        `,
        [`%${searchQuery}%`]
    );

    return rows;
}


// ============================================================
// EXPORT
// ============================================================

module.exports = {
    getAllWords,
    getWordById,
    addWord,
    updateWord,
    deleteWord,
    searchWords
};