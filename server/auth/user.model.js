const db = require("../config/database");

async function findUserByEmail(email) {
    const query = `
        SELECT
            id,
            full_name,
            email,
            password_hash,
            role,
            status,
            created_at,
            updated_at
        FROM users
        WHERE email = ?
        LIMIT 1;
    `;

    const [rows] = await db.query(query, [email]);

    return rows[0] || null;
}

async function findUserById(id) {
    const query = `
        SELECT
            id,
            full_name,
            email,
            role,
            status,
            created_at,
            updated_at
        FROM users
        WHERE id = ?
        LIMIT 1;
    `;

    const [rows] = await db.query(query, [id]);

    return rows[0] || null;
}

async function createUser({
    full_name,
    email,
    password_hash,
    role = "user",
    status = "active"
}) {
    const query = `
        INSERT INTO users (
            full_name,
            email,
            password_hash,
            role,
            status
        )
        VALUES (?, ?, ?, ?, ?);
    `;

    const [result] = await db.query(query, [
        full_name,
        email,
        password_hash,
        role,
        status
    ]);

    return {
        id: result.insertId,
        full_name,
        email,
        role,
        status
    };
}

async function countOwners() {
    const [rows] = await db.query(
        "SELECT COUNT(*) AS total FROM users WHERE role = 'owner';"
    );
    return Number(rows[0].total);
}

module.exports = {
    findUserByEmail,
    findUserById,
    createUser,
    countOwners
};