const express = require("express");

const router = express.Router();

const dictionaryController = require("../controllers/dictionary.controller");
const mediaController = require("../admin/media.controller");


router.get("/site-settings", dictionaryController.siteSettings);

router.get("/suggest", dictionaryController.suggest);

router.get("/word-of-the-day", dictionaryController.wordOfTheDay);

router.get("/browse/:letter", dictionaryController.browse);

router.get("/media/:kind/:mediaId", mediaController.serveMediaFile);

router.get(
    "/:word",
    dictionaryController.searchWord
);


module.exports = router;