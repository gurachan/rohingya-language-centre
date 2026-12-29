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

            return res.status(404).json({
                success: false,
                message: "Word not found"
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

module.exports = {
    searchWord,
    suggest,
    wordOfTheDay
};