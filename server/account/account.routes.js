const express = require("express");
const router = express.Router();
const controller = require("./account.controller");
const { authenticate } = require("../auth/auth.middleware");

router.use(authenticate);
router.get("/saved-words", controller.listSavedWords);
router.post("/saved-words", controller.saveWord);
router.delete("/saved-words/:wordId", controller.removeSavedWord);

router.get("/word-lists", controller.listWordLists);
router.post("/word-lists", controller.createWordList);
router.delete("/word-lists/:listId", controller.deleteWordList);
router.post("/word-lists/:listId/words", controller.addWordToList);
router.delete("/word-lists/:listId/words/:wordId", controller.removeWordFromList);
router.post("/change-password", controller.changePassword);

module.exports = router;
