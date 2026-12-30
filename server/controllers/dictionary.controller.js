 const dictionaryModel = require("../models/dictionary.model");


async function searchWord(req, res) {

    try {

        const { word } = req.params;


        if (!word) {

            return res.status(400).json({
                success: false,
                message: "Word is required"
            });

        }


        const result = await dictionaryModel.findWord(word);


        if (result.length === 0) {

            let suggestions = [];
            try {
                suggestions = await dictionaryModel.similarWords(word);
            } catch (suggestionError) {
                console.error(
                    "SIMILAR WORDS ERROR:",
                    suggestionError.sqlMessage || suggestionError.message
                );
            }

            return res.status(404).json({
                success: false,
                message: "Word not found",
                suggestions
            });

        }


        return res.status(200).json({

            success: true,
            count: result.length,
            data: result

        });


    } catch (error) {

        console.error("DICTIONARY SEARCH ERROR:");
        console.error(error.sqlMessage || error.message);


        return res.status(500).json({

            success: false,
            message: "Internal server error"

        });

    }

}


async function suggest(req, res) {
    try {
        const q = (req.query.q || "").trim();
        if (!q) return res.json({ success: true, data: [] });
        const data = await dictionaryModel.suggestWords(q);
        return res.json({ success: true, data });
    } catch (error) {
        console.error("SUGGEST ERROR:", error.sqlMessage || error.message);
        return res.status(500).json({ success: false, message: "Internal server error" });
    }
}

async function wordOfTheDay(req, res) {
    try {
        const word = await dictionaryModel.wordOfTheDay();
        if (!word) return res.status(404).json({ success: false, message: "No published words yet." });
        return res.json({ success: true, word });
    } catch (error) {
        console.error("WORD OF DAY ERROR:", error.sqlMessage || error.message);
        return res.status(500).json({ success: false, message: "Internal server error" });
    }
}

async function browse(req, res) {
    try {
        const letter = String(req.params.letter || "").trim().toLowerCase();
        if (!(/^[a-z]$/.test(letter) || /^[\u{10D00}-\u{10D1B}]$/u.test(letter))) {
            return res.status(400).json({
                success: false,
                message: "Browse letter must be A to Z or a Rohingya Hanifi letter."
            });
        }
        const limit = Math.min(
            Math.max(Number(req.query.limit) || 100, 1),
            200
        );
        const offset = Math.max(Number(req.query.offset) || 0, 0);
        const { rows, total } = await dictionaryModel.browseWords(
            letter, limit, offset
        );
        return res.json({
            success: true,
            letter,
            total,
            limit,
            offset,
            data: rows
        });
    } catch (error) {
        console.error("BROWSE ERROR:", error.sqlMessage || error.message);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
}


const db = require("../config/database");

// Public site settings wired from Admin > Settings.
async function siteSettings(req, res) {
    const settings = { site_name: "Rohingya Language Centre", contact_email: "", announcement: "" };
    try {
        const [rows] = await db.query(
            "SELECT setting_key, setting_value FROM settings WHERE setting_key IN ('site_name','contact_email','announcement')");
        rows.forEach(r => { if (r.setting_value) settings[r.setting_key] = r.setting_value; });
    } catch (e) { /* defaults */ }
    return res.json({ success: true, settings });
}

module.exports = {
    searchWord,
    suggest,
    wordOfTheDay,
    browse,
    siteSettings
};