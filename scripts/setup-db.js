// One-time/idempotent database setup for RLC.
// Creates the database (if permitted), all tables from
// database/schema.sql, and starter categories.
// Safe to run on every deploy: existing tables/data are kept.
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

async function main() {
  const { DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD } = process.env;
  if (!DB_HOST || !DB_USER || !DB_PASSWORD || !DB_NAME) {
    console.log('setup-db: database env vars not set, skipping.');
    return;
  }
  const base = {
    host: DB_HOST,
    port: Number(DB_PORT || 3306),
    user: DB_USER,
    password: DB_PASSWORD,
    ssl: { rejectUnauthorized: false },
    multipleStatements: true,
  };
  // Create database if the user is allowed to (TiDB root can).
  try {
    const admin = await mysql.createConnection(base);
    await admin.query(`CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\``);
    await admin.end();
  } catch (e) {
    console.log('setup-db: could not create database (may already exist):', e.code || e.message);
  }
  const conn = await mysql.createConnection({ ...base, database: DB_NAME });
  let schema = fs.readFileSync(path.join(__dirname, '..', 'database', 'schema.sql'), 'utf8');
  schema = schema.replace(/CREATE TABLE /g, 'CREATE TABLE IF NOT EXISTS ');
  await conn.query(schema);
  await conn.query(`INSERT INTO categories (name, description) VALUES
    ('Daily Life','Everyday vocabulary'),('Family','Family and relationships'),
    ('Food','Food and drink'),('Animals','Animals and nature'),
    ('Human Body','Body and health basics'),('Health','Medical vocabulary'),
    ('Education','School and learning'),('Culture','Culture, traditions, and society'),
    ('Religion','Religious vocabulary'),('Nature','Environment and weather')
    ON DUPLICATE KEY UPDATE description = VALUES(description)`);
  const [rows] = await conn.query('SHOW TABLES');
  console.log(`setup-db: ready, ${rows.length} tables in ${DB_NAME}.`);
  await conn.end();
}
main().catch((e) => { console.error('setup-db failed:', e.message); process.exit(1); });
