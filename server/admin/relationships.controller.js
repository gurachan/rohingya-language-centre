// ============================================================
// Rohingya Language Centre
// Dictionary Relationships Controller
// ============================================================

const db = require("../config/database");
const { recordHistory } = require("./history");


// ============================================================
// RELATIONSHIP TYPE CONFIGURATION
// ============================================================

const relationshipTypes = {

    synonym: {
        table: "synonyms",
        column: "synonym",
        resultKey: "synonyms"
    },

    antonym: {
        table: "antonyms",
        column: "antonym",
        resultKey: "antonyms"
    },

    related_word: {
        table: "related_words",
        column: "related_word",
        resultKey: "related_words"
    },

    derived_word: {
        table: "derived_words",
        column: "derived_word",
        resultKey: "derived_words"
    },

    word_form: {
        table: "word_forms",
        column: "word_form",
        resultKey: "word_forms"
    }

};


// ============================================================
// GET RELATIONSHIP TYPE
// ============================================================

function getRelationshipType(type) {

    return relationshipTypes[type] || null;

}


// ============================================================
// VALIDATE DICTIONARY WORD
// ============================================================

async function dictionaryWordExists(wordId) {

    const [rows] = await db.query(
        `
        SELECT
            id
        FROM dictionary_words
        WHERE id = ?
        LIMIT 1;
        `,
        [wordId]
    );

    return rows.length > 0;

}


// ============================================================
// GET ALL RELATIONSHIPS
// ============================================================

async function getRelationships(req, res) {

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

        const exists =
            await dictionaryWordExists(
                wordId
            );


        if (!exists) {

            return res.status(404).json({
                success: false,
                message:
                    "Dictionary word not found."
            });

        }


        const results = {

            synonyms: [],

            antonyms: [],

            related_words: [],

            derived_words: [],

            word_forms: []

        };


        for (
            const config
            of Object.values(relationshipTypes)
        ) {

            const query = `
                SELECT
                    id,
                    ${config.column} AS value
                FROM ${config.table}
                WHERE word_id = ?
                ORDER BY id ASC;
            `;


            const [rows] =
                await db.query(
                    query,
                    [wordId]
                );


            results[config.resultKey] =
                rows;

        }


        return res.json({

            success: true,

            wordId,

            relationships: results

        });

    } catch (error) {

        console.error(
            "GET RELATIONSHIPS ERROR:",
            error
        );


        return res.status(500).json({

            success: false,

            message:
                "Failed to load dictionary relationships."

        });

    }

}


// ============================================================
// ADD RELATIONSHIP
// ============================================================

async function addRelationship(req, res) {

    const wordId =
        Number(req.params.wordId);


    if (!wordId) {

        return res.status(400).json({
            success: false,
            message:
                "Invalid dictionary word ID."
        });

    }


    const type =
        String(
            req.body.type || ""
        ).trim();


    const value =
        String(
            req.body.value || ""
        ).trim();


    const config =
        getRelationshipType(type);


    if (!config) {

        return res.status(400).json({

            success: false,

            message:
                "Invalid relationship type."

        });

    }


    if (!value) {

        return res.status(400).json({

            success: false,

            message:
                "Relationship value is required."

        });

    }


    try {

        const exists =
            await dictionaryWordExists(
                wordId
            );


        if (!exists) {

            return res.status(404).json({

                success: false,

                message:
                    "Dictionary word not found."

            });

        }


        const [existing] = await db.query(
            `SELECT id FROM ${config.table}
             WHERE word_id = ? AND LOWER(${config.column}) = LOWER(?) LIMIT 1`,
            [wordId, value]
        );
        if (existing.length > 0) {
            return res.status(409).json({
                success: false,
                message: "That relationship already exists for this word."
            });
        }

        const query = `
            INSERT INTO ${config.table}
            (
                word_id,
                ${config.column}
            )
            VALUES (?, ?);
        `;


        const [result] =
            await db.query(
                query,
                [
                    wordId,
                    value
                ]
            );


        await recordHistory(wordId, req.user, "relationship_added",
            `${type} added: ${value}`);

        return res.status(201).json({

            success: true,

            message:
                "Dictionary relationship added successfully.",

            relationship: {

                id: result.insertId,

                word_id: wordId,

                type,

                value

            }

        });

    } catch (error) {

        console.error(
            "ADD RELATIONSHIP ERROR:",
            error
        );


        return res.status(500).json({

            success: false,

            message:
                "Failed to add dictionary relationship."

        });

    }

}


// ============================================================
// DELETE RELATIONSHIP
// ============================================================

async function deleteRelationship(req, res) {

    const wordId =
        Number(req.params.wordId);


    const relationshipId =
        Number(
            req.params.relationshipId
        );


    const type =
        String(
            req.params.type || ""
        ).trim();


    if (!wordId) {

        return res.status(400).json({

            success: false,

            message:
                "Invalid dictionary word ID."

        });

    }


    if (!relationshipId) {

        return res.status(400).json({

            success: false,

            message:
                "Invalid relationship ID."

        });

    }


    const config =
        getRelationshipType(type);


    if (!config) {

        return res.status(400).json({

            success: false,

            message:
                "Invalid relationship type."

        });

    }


    try {

        const query = `
            DELETE FROM ${config.table}
            WHERE id = ?
            AND word_id = ?;
        `;


        const [result] =
            await db.query(
                query,
                [
                    relationshipId,
                    wordId
                ]
            );


        if (
            result.affectedRows === 0
        ) {

            return res.status(404).json({

                success: false,

                message:
                    "Dictionary relationship not found."

            });

        }


        await recordHistory(wordId, req.user, "relationship_deleted",
            `${type} relationship #${relationshipId} deleted`);

        return res.json({

            success: true,

            message:
                "Dictionary relationship deleted successfully.",

            relationshipId

        });

    } catch (error) {

        console.error(
            "DELETE RELATIONSHIP ERROR:",
            error
        );


        return res.status(500).json({

            success: false,

            message:
                "Failed to delete dictionary relationship."

        });

    }

}


// ============================================================
// EXPORT
// ============================================================

module.exports = {

    getRelationships,

    addRelationship,

    deleteRelationship,

    getRelationshipType

};