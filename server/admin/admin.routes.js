const express = require("express");
const router = express.Router();
const controller = require("./admin.controller");
const lexicon = require("./lexicon.controller");
const { authenticate, authorize, requireStaff } = require("../auth/auth.middleware");

router.use(authenticate);
router.use(requireStaff);

const managers = authorize("owner", "super_admin");

router.get("/users", managers, controller.listUsers);
router.post("/users", managers, controller.createUser);
router.put("/users/:userId", managers, controller.updateUser);
router.post("/users/:userId/reset-password", managers, controller.resetUserPassword);
router.delete("/users/:userId", managers, controller.removeUser);
router.post("/transfer-ownership", authorize("owner"), controller.transferOwnership);

router.get(
    "/activity",
    authorize("owner", "super_admin", "dictionary_manager"),
    controller.listActivity
);

router.get("/settings", managers, controller.getSettings);
router.put("/settings", managers, controller.updateSettings);

router.post("/security/change-password", controller.changeOwnPassword);

const lexiconEditors = authorize(
    "owner", "super_admin", "dictionary_manager",
    "dictionary_editor", "translator", "reviewer"
);
router.post(
    "/lexicon/import",
    authorize("owner", "super_admin", "dictionary_manager"),
    lexicon.importSource
);
router.get("/lexicon", lexiconEditors, lexicon.listImports);
router.post("/lexicon/:id/approve", lexiconEditors, lexicon.approveImport);
router.post("/lexicon/:id/reject", lexiconEditors, lexicon.rejectImport);
router.delete(
    "/lexicon/pending",
    authorize("owner", "super_admin", "dictionary_manager"),
    lexicon.deletePending
);

module.exports = router;
