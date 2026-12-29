const express = require("express");
const router = express.Router();
const controller = require("./account.controller");
const { authenticate } = require("../auth/auth.middleware");

router.use(authenticate);
router.get("/saved-words", controller.listSavedWords);
router.post("/saved-words", controller.saveWord);
router.delete("/saved-words/:wordId", controller.removeSavedWord);

module.exports = router;
