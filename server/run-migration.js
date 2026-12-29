require("dotenv").config();

const fs = require("fs");
const path = require("path");
const mysql = require("mysql2/promise");

// Usage: node server/run-migration.js 011_add_latin_transliteration.sql
// Runs one migration file from database/migrations against the
// database configured in .env (DB_HOST, DB_PORT, DB_USER,
// DB_PASSWORD, DB_NAME). Take a backup before running migrations
// on a live database.

async function runMigration() {
    const fileName = path.basename(process.argv[2] || "");

    if (!fileName.endsWith(".sql")) {
        console.error(
            "Usage: node server/run-migration.js <migration-file.sql>"
        );
        process.exit(1);
    }

    const filePath = path.join(
        __dirname,
        "..",
        "database",
        "migrations",
        fileName
    );

    if (!fs.existsSync(filePath)) {
        console.error(`Migration not found: ${fileName}`);
        process.exit(1);
    }

    const sql = fs.readFileSync(filePath, "utf8");

    const connection = await mysql.createConnection({
        host: process.env.DB_HOST,
        port: process.env.DB_PORT,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME,
        ssl: {
            rejectUnauthorized: false
        },
        multipleStatements: true
    });

    try {
        await connection.query(sql);
        console.log(`Migration completed: ${fileName}`);
    } finally {
        await connection.end();
    }
}

runMigration().catch((error) => {
    console.error("Migration failed:");
    console.error(error.message);
    process.exit(1);
});
