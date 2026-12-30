// TOTP two-factor authentication (RFC 4226/6238) using Node crypto only.
const crypto = require("crypto");
const db = require("../config/database");

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

function base32Encode(buffer) {
    let bits = 0, value = 0, output = "";
    for (const byte of buffer) {
        value = (value << 8) | byte; bits += 8;
        while (bits >= 5) { output += ALPHABET[(value >>> (bits - 5)) & 31]; bits -= 5; }
    }
    if (bits > 0) output += ALPHABET[(value << (5 - bits)) & 31];
    return output;
}

function base32Decode(secret) {
    const clean = String(secret || "").toUpperCase().replace(/[^A-Z2-7]/g, "");
    let bits = 0, value = 0; const bytes = [];
    for (const ch of clean) {
        value = (value << 5) | ALPHABET.indexOf(ch); bits += 5;
        if (bits >= 8) { bytes.push((value >>> (bits - 8)) & 255); bits -= 8; }
    }
    return Buffer.from(bytes);
}

function generateSecret() { return base32Encode(crypto.randomBytes(20)); }

function totpCode(secret, timeMs = Date.now()) {
    const counter = Math.floor(timeMs / 30000);
    const buf = Buffer.alloc(8);
    buf.writeBigUInt64BE(BigInt(counter));
    const hash = crypto.createHmac("sha1", base32Decode(secret)).update(buf).digest();
    const offset = hash[hash.length - 1] & 0x0f;
    const code = ((hash[offset] & 0x7f) << 24) | (hash[offset + 1] << 16) |
        (hash[offset + 2] << 8) | hash[offset + 3];
    return String(code % 1000000).padStart(6, "0");
}

function verifyTotp(secret, code, timeMs = Date.now()) {
    const supplied = String(code || "").replace(/\s/g, "");
    if (!/^\d{6}$/.test(supplied) || !secret) return false;
    for (const drift of [-1, 0, 1]) {
        const expected = totpCode(secret, timeMs + drift * 30000);
        if (crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(supplied))) return true;
    }
    return false;
}

let columnsReady = null;
function ensureTotpColumns() {
    if (!columnsReady) {
        columnsReady = (async () => {
            for (const col of ["totp_secret VARCHAR(64) NULL", "totp_enabled TINYINT(1) NOT NULL DEFAULT 0"]) {
                try { await db.query(`ALTER TABLE users ADD COLUMN ${col}`); }
                catch (e) { if (!/Duplicate column/i.test(e.message)) throw e; }
            }
        })().catch(e => { columnsReady = null; throw e; });
    }
    return columnsReady;
}

module.exports = { generateSecret, totpCode, verifyTotp, ensureTotpColumns, base32Encode, base32Decode };
