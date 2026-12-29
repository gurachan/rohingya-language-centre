const express = require("express");
const router = express.Router();

const {
    register,
    login,
    setupOwner
} = require("./auth.controller");

const {
    authenticate,
    authorize
} = require("./auth.middleware");

router.post("/register", register);

router.post("/login", login);

router.post("/setup-owner", setupOwner);

router.get(
    "/protected",
    authenticate,
    (req, res) => {
        return res.status(200).json({
            success: true,
            message: "Authentication middleware is working.",
            user: req.user
        });
    }
);

router.get(
    "/admin-test",
    authenticate,
    authorize(
        "owner",
        "super_admin",
        "dictionary_manager",
        "dictionary_editor"
    ),
    (req, res) => {
        return res.status(200).json({
            success: true,
            message: "Role authorization is working.",
            user: req.user
        });
    }
);

module.exports = router;