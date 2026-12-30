// Admin sections: users/staff, activity/audit, settings, security.
const bcrypt = require("bcrypt");
const db = require("../config/database");
const { ensureHistoryTable } = require("./history");

const ROLES = [
    "super_admin", "dictionary_manager", "dictionary_editor",
    "translator", "reviewer", "audio_editor", "image_editor"
];
const STATUSES = ["active", "inactive", "blocked"];

async function listUsers(req, res) {
    try {
        const [rows] = await db.query(
            `SELECT id, full_name, email, role, status, last_login, created_at
             FROM users ORDER BY id ASC`
        );
        return res.json({
            success: true,
            // Staff/team accounts only (no viewer role in the team).
            users: rows.filter((u) => u.role !== "viewer"),
            // Public learner accounts created on the public website.
            public_users: rows.filter((u) => u.role === "viewer")
        });
    } catch (error) {
        console.error("LIST USERS ERROR:", error);
        return res.status(500).json({ success: false, message: "Failed to load users." });
    }
}

async function createUser(req, res) {
    const { full_name, email, password, role } = req.body || {};
    if (!full_name || !email || !password || password.length < 10) {
        return res.status(400).json({
            success: false,
            message: "Full name, email, and a temporary password of at least 10 characters are required."
        });
    }
    if (!ROLES.includes(role)) {
        return res.status(400).json({ success: false, message: "Please choose a valid role." });
    }
    if (role === "super_admin" && req.user.role !== "owner") {
        return res.status(403).json({ success: false, message: "Only the owner can create a Super Admin." });
    }
    try {
        const [existing] = await db.query(
            "SELECT id FROM users WHERE email = ? LIMIT 1", [String(email).trim()]
        );
        if (existing.length) {
            return res.status(409).json({ success: false, message: "A user with this email already exists." });
        }
        const passwordHash = await bcrypt.hash(password, 12);
        const [result] = await db.query(
            `INSERT INTO users (full_name, email, password_hash, role, status)
             VALUES (?, ?, ?, ?, 'active')`,
            [String(full_name).trim(), String(email).trim(), passwordHash, role]
        );
        return res.status(201).json({
            success: true,
            message: "Staff account created. Share the temporary password with them privately; they should change it in Security.",
            user: { id: result.insertId, full_name, email, role, status: "active" }
        });
    } catch (error) {
        console.error("CREATE USER ERROR:", error);
        return res.status(500).json({ success: false, message: "Failed to create user." });
    }
}

async function updateUser(req, res) {
    const userId = Number(req.params.userId);
    const { role, status } = req.body || {};
    if (!userId || !(ROLES.includes(role) || role === "viewer") || !STATUSES.includes(status)) {
        return res.status(400).json({ success: false, message: "Valid role and status are required." });
    }
    if (role === "super_admin" && req.user.role !== "owner") {
        return res.status(403).json({ success: false, message: "Only the owner can make a Super Admin." });
    }
    try {
        const [rows] = await db.query("SELECT id, role FROM users WHERE id = ? LIMIT 1", [userId]);
        if (!rows.length) return res.status(404).json({ success: false, message: "User not found." });
        if (rows[0].role === "owner") {
            return res.status(403).json({ success: false, message: "The owner account cannot be changed here." });
        }
        if (rows[0].role === "viewer") {
            // Public learner: owner may only activate/block, never
            // turn a public account into staff from this endpoint.
            await db.query("UPDATE users SET status = ? WHERE id = ?", [status, userId]);
            return res.json({ success: true, message: "Public user status updated." });
        }
        if (!ROLES.includes(role)) {
            return res.status(400).json({ success: false, message: "Please choose a valid staff role." });
        }
        if (userId === req.user.id && status !== "active") {
            return res.status(400).json({ success: false, message: "You cannot deactivate your own account." });
        }
        await db.query("UPDATE users SET role = ?, status = ? WHERE id = ?", [role, status, userId]);
        return res.json({ success: true, message: "User updated." });
    } catch (error) {
        console.error("UPDATE USER ERROR:", error);
        return res.status(500).json({ success: false, message: "Failed to update user." });
    }
}

async function resetUserPassword(req, res) {
    const userId = Number(req.params.userId);
    const { password } = req.body || {};
    if (!userId || !password || password.length < 10) {
        return res.status(400).json({ success: false, message: "A temporary password of at least 10 characters is required." });
    }
    try {
        const [rows] = await db.query("SELECT id, role FROM users WHERE id = ? LIMIT 1", [userId]);
        if (!rows.length) return res.status(404).json({ success: false, message: "User not found." });
        if (rows[0].role === "owner" && req.user.id !== userId) {
            return res.status(403).json({ success: false, message: "The owner password cannot be reset here." });
        }
        const passwordHash = await bcrypt.hash(password, 12);
        await db.query("UPDATE users SET password_hash = ? WHERE id = ?", [passwordHash, userId]);
        return res.json({ success: true, message: "Temporary password set. Share it privately." });
    } catch (error) {
        console.error("RESET PASSWORD ERROR:", error);
        return res.status(500).json({ success: false, message: "Failed to reset password." });
    }
}

async function removeUser(req, res) {
    const userId = Number(req.params.userId);
    if (!userId) {
        return res.status(400).json({ success: false, message: "Invalid user ID." });
    }
    if (userId === req.user.id) {
        return res.status(400).json({ success: false, message: "You cannot remove your own account." });
    }
    try {
        const [rows] = await db.query(
            "SELECT id, full_name, role FROM users WHERE id = ? LIMIT 1", [userId]
        );
        if (!rows.length) return res.status(404).json({ success: false, message: "User not found." });
        if (rows[0].role === "owner") {
            return res.status(403).json({ success: false, message: "The owner cannot be removed." });
        }
        if (rows[0].role === "super_admin" && req.user.role !== "owner") {
            return res.status(403).json({ success: false, message: "Only the owner can remove a Super Admin." });
        }
        // Clean up any learner data attached to the account, if present.
        for (const sql of [
            "DELETE FROM user_saved_words WHERE user_id = ?",
            "DELETE i FROM user_word_list_items i JOIN user_word_lists l ON l.id = i.list_id WHERE l.user_id = ?",
            "DELETE FROM user_word_lists WHERE user_id = ?"
        ]) {
            try { await db.query(sql, [userId]); } catch (e) { /* table may not exist yet */ }
        }
        await db.query("DELETE FROM users WHERE id = ?", [userId]);
        return res.json({
            success: true,
            message: `${rows[0].full_name} has been removed from the team. They can no longer sign in to the admin panel.`
        });
    } catch (error) {
        console.error("REMOVE USER ERROR:", error);
        return res.status(500).json({ success: false, message: "Failed to remove user." });
    }
}

async function transferOwnership(req, res) {
    const newOwnerId = Number((req.body || {}).user_id);
    const password = (req.body || {}).password;
    if (!newOwnerId || !password) {
        return res.status(400).json({ success: false, message: "Choose the new owner and enter your password to confirm." });
    }
    if (newOwnerId === req.user.id) {
        return res.status(400).json({ success: false, message: "You are already the owner." });
    }
    let connection;
    try {
        const [me] = await db.query(
            "SELECT id, full_name, password_hash, role FROM users WHERE id = ? LIMIT 1", [req.user.id]
        );
        if (!me.length || me[0].role !== "owner") {
            return res.status(403).json({ success: false, message: "Only the current owner can transfer ownership." });
        }
        const matches = await bcrypt.compare(password, me[0].password_hash);
        if (!matches) {
            return res.status(401).json({ success: false, message: "Your password is incorrect. Ownership was not changed." });
        }
        const [target] = await db.query(
            "SELECT id, full_name, role, status FROM users WHERE id = ? LIMIT 1", [newOwnerId]
        );
        if (!target.length) return res.status(404).json({ success: false, message: "That team member was not found." });
        if (target[0].role === "viewer") {
            return res.status(400).json({ success: false, message: "A public learner cannot become owner. First add them as a team member." });
        }
        if (target[0].status !== "active") {
            return res.status(400).json({ success: false, message: "The new owner account must be active." });
        }
        connection = await db.getConnection();
        await connection.beginTransaction();
        await connection.query("UPDATE users SET role = 'super_admin' WHERE id = ?", [req.user.id]);
        await connection.query("UPDATE users SET role = 'owner' WHERE id = ?", [newOwnerId]);
        await connection.commit();
        return res.json({
            success: true,
            message: `Ownership transferred to ${target[0].full_name}. You are now Super Admin. Please sign in again so your new role takes effect.`
        });
    } catch (error) {
        if (connection) { try { await connection.rollback(); } catch (e) {} }
        console.error("TRANSFER OWNERSHIP ERROR:", error);
        return res.status(500).json({ success: false, message: "Failed to transfer ownership. Nothing was changed." });
    } finally {
        if (connection) connection.release();
    }
}

async function listActivity(req, res) {
    try {
        await ensureHistoryTable();
        const [rows] = await db.query(
            `SELECT h.id, h.word_id, w.english_word, h.user_name,
                    h.action, h.details, h.created_at
             FROM dictionary_history h
             LEFT JOIN dictionary_words w ON w.id = h.word_id
             ORDER BY h.created_at DESC, h.id DESC
             LIMIT 200`
        );
        return res.json({ success: true, activity: rows });
    } catch (error) {
        console.error("LIST ACTIVITY ERROR:", error);
        return res.status(500).json({ success: false, message: "Failed to load activity." });
    }
}

const SETTING_KEYS = ["site_name", "contact_email", "announcement"];

async function getSettings(req, res) {
    try {
        const [rows] = await db.query(
            "SELECT setting_key, setting_value FROM settings WHERE setting_key IN (?, ?, ?)",
            SETTING_KEYS
        );
        const settings = { site_name: "Rohingya Language Centre", contact_email: "", announcement: "" };
        rows.forEach((r) => { settings[r.setting_key] = r.setting_value || ""; });
        return res.json({ success: true, settings });
    } catch (error) {
        console.error("GET SETTINGS ERROR:", error);
        return res.status(500).json({ success: false, message: "Failed to load settings." });
    }
}

async function updateSettings(req, res) {
    try {
        for (const key of SETTING_KEYS) {
            if (Object.prototype.hasOwnProperty.call(req.body || {}, key)) {
                const value = String(req.body[key] || "").slice(0, 1000);
                await db.query(
                    `INSERT INTO settings (setting_key, setting_value)
                     VALUES (?, ?)
                     ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`,
                    [key, value]
                );
            }
        }
        return res.json({ success: true, message: "Settings saved." });
    } catch (error) {
        console.error("UPDATE SETTINGS ERROR:", error);
        return res.status(500).json({ success: false, message: "Failed to save settings." });
    }
}

async function changeOwnPassword(req, res) {
    const { current_password, new_password } = req.body || {};
    if (!current_password || !new_password || new_password.length < 10) {
        return res.status(400).json({
            success: false,
            message: "Current password and a new password of at least 10 characters are required."
        });
    }
    try {
        const [rows] = await db.query(
            "SELECT password_hash FROM users WHERE id = ? LIMIT 1", [req.user.id]
        );
        if (!rows.length) return res.status(404).json({ success: false, message: "User not found." });
        const matches = await bcrypt.compare(current_password, rows[0].password_hash);
        if (!matches) {
            return res.status(401).json({ success: false, message: "Current password is incorrect." });
        }
        const passwordHash = await bcrypt.hash(new_password, 12);
        await db.query("UPDATE users SET password_hash = ? WHERE id = ?", [passwordHash, req.user.id]);
        return res.json({ success: true, message: "Password changed." });
    } catch (error) {
        console.error("CHANGE PASSWORD ERROR:", error);
        return res.status(500).json({ success: false, message: "Failed to change password." });
    }
}


async function exportDictionary(req, res) {
    // Full dictionary backup as JSON. Media file_data blobs are excluded;
    // media metadata (ids, type, language, speaker, consent) is included.
    const tables = {
        categories: "SELECT * FROM categories ORDER BY id",
        words: "SELECT * FROM dictionary_words ORDER BY id",
        meanings: "SELECT * FROM dictionary_meanings ORDER BY word_id, meaning_order, id",
        examples: "SELECT * FROM examples ORDER BY meaning_id, id",
        synonyms: "SELECT * FROM synonyms ORDER BY word_id, id",
        antonyms: "SELECT * FROM antonyms ORDER BY word_id, id",
        related_words: "SELECT * FROM related_words ORDER BY word_id, id",
        derived_words: "SELECT * FROM derived_words ORDER BY word_id, id",
        word_forms: "SELECT * FROM word_forms ORDER BY word_id, id",
        images: "SELECT id, word_id, image_path, file_name, mime_type, caption, credit, created_at FROM images ORDER BY word_id, id",
        audio: "SELECT id, word_id, meaning_id, audio_type, language, audio_path, file_name, mime_type, speaker, consent, created_at FROM audio ORDER BY word_id, id",
        history: "SELECT * FROM dictionary_history ORDER BY id"
    };
    try {
        const data = { exported_at: new Date().toISOString(), exported_by: req.user.email || req.user.id, format: "rlc-dictionary-export-v1" };
        for (const [key, sql] of Object.entries(tables)) {
            try { const [rows] = await db.query(sql); data[key] = rows; }
            catch (e) { data[key] = []; }
        }
        data.counts = Object.fromEntries(Object.keys(tables).map(k => [k, data[k].length]));
        const stamp = new Date().toISOString().slice(0, 10);
        res.setHeader("Content-Type", "application/json");
        res.setHeader("Content-Disposition", `attachment; filename="rlc-dictionary-backup-${stamp}.json"`);
        return res.send(JSON.stringify(data, null, 2));
    } catch (error) {
        console.error("EXPORT ERROR:", error);
        return res.status(500).json({ success: false, message: "Failed to export dictionary." });
    }
}


const { generateSecret, verifyTotp, ensureTotpColumns } = require("../auth/totp");

async function twoFactorStatus(req, res) {
    try {
        await ensureTotpColumns();
        const [rows] = await db.query("SELECT totp_enabled FROM users WHERE id = ? LIMIT 1", [req.user.id]);
        return res.json({ success: true, enabled: Boolean(rows.length && rows[0].totp_enabled) });
    } catch (e) { return res.status(500).json({ success: false, message: "Failed to load two-factor status." }); }
}

async function twoFactorSetup(req, res) {
    try {
        await ensureTotpColumns();
        const [rows] = await db.query("SELECT email, totp_enabled FROM users WHERE id = ? LIMIT 1", [req.user.id]);
        if (rows.length && rows[0].totp_enabled) {
            return res.status(409).json({ success: false, message: "Two-factor is already enabled. Disable it first to set up again." });
        }
        const secret = generateSecret();
        await db.query("UPDATE users SET totp_secret = ?, totp_enabled = 0 WHERE id = ?", [secret, req.user.id]);
        const label = encodeURIComponent(`Rohingya Language Centre:${rows[0].email}`);
        return res.json({ success: true, secret,
            otpauth_url: `otpauth://totp/${label}?secret=${secret}&issuer=${encodeURIComponent("Rohingya Language Centre")}&digits=6&period=30`,
            message: "Add this secret to your authenticator app, then enter a code to enable." });
    } catch (e) { return res.status(500).json({ success: false, message: "Failed to start two-factor setup." }); }
}

async function twoFactorEnable(req, res) {
    try {
        await ensureTotpColumns();
        const [rows] = await db.query("SELECT totp_secret FROM users WHERE id = ? LIMIT 1", [req.user.id]);
        if (!rows.length || !rows[0].totp_secret) {
            return res.status(400).json({ success: false, message: "Start setup first to get a secret." });
        }
        if (!verifyTotp(rows[0].totp_secret, (req.body || {}).code)) {
            return res.status(401).json({ success: false, message: "That code is not correct. Check your authenticator app and try again." });
        }
        await db.query("UPDATE users SET totp_enabled = 1 WHERE id = ?", [req.user.id]);
        return res.json({ success: true, enabled: true, message: "Two-factor authentication is now enabled." });
    } catch (e) { return res.status(500).json({ success: false, message: "Failed to enable two-factor." }); }
}

async function twoFactorDisable(req, res) {
    const password = (req.body || {}).password;
    if (!password) return res.status(400).json({ success: false, message: "Enter your password to disable two-factor." });
    try {
        await ensureTotpColumns();
        const [rows] = await db.query("SELECT password_hash FROM users WHERE id = ? LIMIT 1", [req.user.id]);
        if (!rows.length || !(await bcrypt.compare(password, rows[0].password_hash))) {
            return res.status(401).json({ success: false, message: "Password is incorrect. Two-factor was not changed." });
        }
        await db.query("UPDATE users SET totp_enabled = 0, totp_secret = NULL WHERE id = ?", [req.user.id]);
        return res.json({ success: true, enabled: false, message: "Two-factor authentication disabled." });
    } catch (e) { return res.status(500).json({ success: false, message: "Failed to disable two-factor." }); }
}

module.exports = {
    listUsers, createUser, updateUser, resetUserPassword, removeUser, transferOwnership,
    listActivity, getSettings, updateSettings, changeOwnPassword, exportDictionary,
    twoFactorStatus, twoFactorSetup, twoFactorEnable, twoFactorDisable
};
