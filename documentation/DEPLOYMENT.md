# RLC Deployment Guide

**Status:** Prepared 28 December 2026. Live database confirmed by the owner on 28 December 2026: **Aiven**. App hosting decided 29 December 2026: **Oracle Cloud Always Free** — see ORACLE_HOSTING.md.

## What we know about the current setup

- The app is a single Node.js/Express service: `npm start` runs `server/server.js`, listening on `PORT` (default 5000). It serves the public site (`client/`), the admin panel (`admin/` at `/admin`), and the API (`/api/v1`).
- The database is MySQL, configured only through environment variables. A September 2026 commit ("Connect dictionary admin to Aiven database") matches the owner's confirmation on 28 December 2026 that the live database is on **Aiven**. (The master plan's Railway mention is superseded for the database.)
- There is no deployment config in the repository yet (no Railway/Render/Docker files), so wherever the app ran before was configured outside the repo.

## Environment variables

Set these in the hosting provider's dashboard — never commit them:

| Variable | Purpose |
|----------|---------|
| `PORT` | Port the host assigns (usually automatic) |
| `DB_HOST` | MySQL host |
| `DB_PORT` | MySQL port |
| `DB_NAME` | Database name |
| `DB_USER` | Database user |
| `DB_PASSWORD` | Database password |
| `JWT_SECRET` | Long random secret for admin login tokens |

`.env.example` in the repository root lists the same names with placeholders.

## Safe deployment order

The code on `main` reads `dictionary_words.rohingya_latin_word` (migration 011). Deploying it against a database without that column breaks dictionary search. Always:

1. **Back up the database** (provider snapshot or `mysqldump`) and note the backup time.
2. **Run pending migrations** against the live database:
   ```bash
   node server/run-migration.js 011_add_latin_transliteration.sql
   ```
   (with the live `DB_*` variables set in the environment where you run it)
3. **Deploy the code** from `main`.
4. **Verify:**
   - `GET /api/v1` returns the health JSON
   - Home page and `/dictionary.html` load
   - Dictionary search works in English, Hanifi, and Latin
   - `/admin/login.html` loads and admin login works
   - `npm test` passes in CI/local before deploy
5. **Rollback plan:** redeploy the previous commit; migration 011 only adds a column and indexes, so old code keeps working against the migrated database.

## Fresh database (new environment)

Use `database/schema.sql` (reconciled, dependency-ordered) instead of running migrations 001–010 numerically — migration 004 references a table created in 009. See `database/migrations/README.md`. Then run `database/seed.sql` after replacing the placeholder owner password hash.

## Hardening checklist before public launch

- [ ] Replace the placeholder owner account/password from `seed.sql`
- [ ] Strong unique `JWT_SECRET`; rotate if ever shared
- [ ] Database SSL with certificate verification (current config uses `rejectUnauthorized: false` — acceptable for development, tighten for production with the provider's CA certificate)
- [ ] Admin two-factor authentication (Master Plan v1.1, Release 1.0)
- [ ] Automated database backups + one tested restore
- [ ] Custom domain + HTTPS
- [ ] Remove legacy `data/client/` copies and tracked `node_modules` from the repository
- [ ] Replace the empty Hanifi font file with a licensed font and test rendering on low-end Android
- [ ] Error logging/monitoring and uptime check on `/api/v1`

## Open decisions (owner)

1. ~~Database provider~~ — confirmed: **Aiven** (owner, 28 December 2026). Still to record: service name/region and backup schedule.
2. **App hosting:** where the Node service runs (Railway/Render/VPS/other), budget, and region (latency for Bangladesh/Myanmar users).
3. **Domain:** register/confirm `rohingyalanguagecentre.org` or chosen alternative.
4. **Access:** who besides the owner can deploy and run migrations.
