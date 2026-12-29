const jwt = require("jsonwebtoken");
const { findUserById } = require("./user.model");

async function authenticate(req, res, next) {
    try {
        const authorization = req.headers.authorization;

        if (!authorization || !authorization.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Authentication required."
            });
        }

        const token = authorization.split(" ")[1];

        if (!process.env.JWT_SECRET) {
            console.error("JWT_SECRET is not configured.");

            return res.status(500).json({
                success: false,
                message: "Authentication service is not configured."
            });
        }

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        const user = await findUserById(decoded.id);

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "User account not found."
            });
        }

        if (user.status !== "active") {
            return res.status(403).json({
                success: false,
                message: "User account is not active."
            });
        }

        req.user = user;

        next();

    } catch (error) {
        console.error("AUTHENTICATION ERROR:");
        console.error(error);

        return res.status(401).json({
            success: false,
            message: "Invalid or expired authentication token."
        });
    }
}

function authorize(...allowedRoles) {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: "Authentication required."
            });
        }

        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: "You do not have permission to perform this action."
            });
        }

        next();
    };
}

// Staff = team accounts created by the owner (owner, super admin,
// dictionary manager/editor, translator, reviewer, audio/image
// editor). Public learner accounts (role "viewer" internally)
// belong on the public website and can never use the admin panel.
const STAFF_ROLES = [
    "owner", "super_admin", "dictionary_manager", "dictionary_editor",
    "translator", "reviewer", "audio_editor", "image_editor"
];

function requireStaff(req, res, next) {
    if (!req.user) {
        return res.status(401).json({
            success: false,
            message: "Authentication required."
        });
    }
    if (!STAFF_ROLES.includes(req.user.role)) {
        return res.status(403).json({
            success: false,
            message: "Public learner accounts cannot access the admin panel. Please use your account on the public website."
        });
    }
    next();
}

module.exports = {
    authenticate,
    authorize,
    requireStaff,
    STAFF_ROLES
};