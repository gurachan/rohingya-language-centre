const db = require("../config/database");

const relationshipTypes = {
    synonym: {
        table: "synonyms",
        column: "synonym"
    },
    antonym: {
        table: "antonyms",
        column: "antonym"
    },
    related_word: {
        table: "related_words",
        column: "related_word"
    },
    derived_word: {
        table: "derived_words",
        column: "derived_word"
    },
    word_form: {
        table: "word_forms",
        column: "word_form"
    }
};

function getRelationshipType(type) {
    return relationshipTypes[type] || null;
}

async function getRelationships(wordId) {
    const results = {
        synonyms: [],
        antonyms: [],
        related_words: [],
        derived_words: [],
        word_forms: []
    };

    for (const [type, config] of Object.entries(relationshipTypes)) {
        const query = `
            SELECT
                id,
                ${config.column} AS value
            FROM ${config.table}
            WHERE word_id = ?
            ORDER BY id ASC;
        `;

        const [rows] = await db.query(
            query,
            [wordId]
        );

        const resultKey = type === "synonym"
            ? "synonyms"
            : type === "antonym"
                ? "antonyms"
                : type === "related_word"
                    ? "related_words"
                    : type === "derived_word"
                        ? "derived_words"
                        : "word_forms";

        results[resultKey] = rows;
    }

    return results;
}

async function addRelationship(wordId, type, value) {
    const config = getRelationshipType(type);

    if (!config) {
        throw new Error("Invalid relationship type.");
    }

    const query = `
        INSERT INTO ${config.table}
        (word_id, ${config.column})
        VALUES (?, ?);
    `;

    const [result] = await db.query(
        query,
        [wordId, value]
    );

    return {
        id: result.insertId,
        word_id: wordId,
        type,
        value
    };
}

async function deleteRelationship(wordId, type, relationshipId) {
    const config = getRelationshipType(type);

    if (!config) {
        throw new Error("Invalid relationship type.");
    }

    const query = `
        DELETE FROM ${config.table}
        WHERE id = ?
        AND word_id = ?;
    `;

    const [result] = await db.query(
        query,
        [relationshipId, wordId]
    );

    return result.affectedRows > 0;
}

module.exports = {
    getRelationships,
    addRelationship,
    deleteRelationship,
    getRelationshipType
};