const bcrypt = require("bcrypt");
const db = require("../config/database");
const { verifyTotp, ensureTotpColumns } = require("./totp");
const jwt = require("jsonwebtoken");

const {
    findUserByEmail,
    createUser,
    countOwners
} = require("./user.model");

async function register(req, res) {
    try {
        const { full_name, email, password } = req.body;

        if (!full_name || !email || !password || password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Full name, email, and a password of at least 8 characters are required."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = await findUserByEmail(normalizedEmail);

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "A user with this email already exists."
            });
        }

        const passwordHash = await bcrypt.hash(password, 12);

        const user = await createUser({
            full_name: full_name.trim(),
            email: normalizedEmail,
            password_hash: passwordHash,
            role: "viewer",
            status: "active"
        });

        return res.status(201).json({
            success: true,
            message: "Learner account created. Welcome to Rohingya Language Centre.",
            user
        });

    } catch (error) {
        console.error("REGISTER ERROR:");
        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Unable to register user."
        });
    }
}

async function login(req, res) {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const user = await findUserByEmail(normalizedEmail);

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        if (user.status !== "active") {
            return res.status(403).json({
                success: false,
                message: "This account is not active."
            });
        }

        const passwordMatches = await bcrypt.compare(
            password,
            user.password_hash
        );

        if (!passwordMatches) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        // Staff two-factor authentication, when enabled for this account.
        if (user.role !== "viewer") {
            try {
                await ensureTotpColumns();
                const [rows] = await db.query(
                    "SELECT totp_secret, totp_enabled FROM users WHERE id = ? LIMIT 1", [user.id]);
                if (rows.length && rows[0].totp_enabled) {
                    const code = (req.body || {}).totp_code;
                    if (!code) {
                        return res.status(401).json({ success: false, code: "totp_required",
                            message: "Enter the 6-digit code from your authenticator app." });
                    }
                    if (!verifyTotp(rows[0].totp_secret, code)) {
                        return res.status(401).json({ success: false, code: "totp_invalid",
                            message: "That authenticator code is not correct. Try again." });
                    }
                }
            } catch (e) { console.error("TOTP LOGIN CHECK ERROR:", e.message); }
        }

        if (!process.env.JWT_SECRET) {
            console.error("JWT_SECRET is not configured.");

            return res.status(500).json({
                success: false,
                message: "Authentication service is not configured."
            });
        }

        const token = jwt.sign(
            {
                id: user.id,
                email: user.email,
                role: user.role
            },
            process.env.JWT_SECRET,
            {
                // Public learners stay signed in longer for regular
                // learning; staff sessions stay short for security.
                expiresIn: user.role === "viewer" ? "30d" : "8h"
            }
        );

        return res.status(200).json({
            success: true,
            message: "Login successful.",
            token,
            user: {
                id: user.id,
                full_name: user.full_name,
                email: user.email,
                role: user.role,
                status: user.status
            }
        });

    } catch (error) {
        console.error("LOGIN ERROR:");
        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Unable to log in."
        });
    }
}

// One-time owner creation. Disabled unless SETUP_TOKEN is configured,
// requires that token, and refuses once an owner account exists.
async function setupOwner(req, res) {
    try {
        const configured = process.env.SETUP_TOKEN;
        if (!configured) {
            return res.status(403).json({ success: false, message: "Owner setup is disabled." });
        }
        const supplied = req.get("x-setup-token") || "";
        const a = Buffer.from(supplied);
        const b = Buffer.from(configured);
        const crypto = require("crypto");
        if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
            return res.status(403).json({ success: false, message: "Invalid setup token." });
        }
        if ((await countOwners()) > 0) {
            return res.status(409).json({ success: false, message: "Owner account already exists. Setup is closed." });
        }
        const { full_name, email, password } = req.body || {};
        if (!full_name || !email || !password || password.length < 10) {
            return res.status(400).json({ success: false, message: "Full name, email, and a password of at least 10 characters are required." });
        }
        const normalizedEmail = email.trim().toLowerCase();
        if (await findUserByEmail(normalizedEmail)) {
            return res.status(409).json({ success: false, message: "A user with this email already exists." });
        }
        const passwordHash = await bcrypt.hash(password, 12);
        const user = await createUser({
            full_name: full_name.trim(),
            email: normalizedEmail,
            password_hash: passwordHash,
            role: "owner",
            status: "active"
        });
        return res.status(201).json({ success: true, message: "Owner account created. You can now log in.", user });
    } catch (error) {
        console.error("SETUP OWNER ERROR:", error);
        return res.status(500).json({ success: false, message: "Unable to create owner account." });
    }
}

module.exports = {
    register,
    login,
    setupOwner
};