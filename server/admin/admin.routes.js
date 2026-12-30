const express = require("express");
const router = express.Router();
const controller = require("./admin.controller");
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
router.get("/export", managers, controller.exportDictionary);
router.put("/settings", managers, controller.updateSettings);

router.post("/security/change-password", controller.changeOwnPassword);
router.get("/security/2fa", controller.twoFactorStatus);
router.post("/security/2fa/setup", controller.twoFactorSetup);
router.post("/security/2fa/enable", controller.twoFactorEnable);
router.post("/security/2fa/disable", controller.twoFactorDisable);

module.exports = router;
