# Rohingya Language Centre (RLC)

Preserving and advancing the Rohingya language through dictionaries, AI, research, and digital resources.

RLC is building a professional English ↔ Rohingya dictionary — Hanifi script, Latin transliteration, IPA, and pronunciation audio — as the foundation for a corpus, voice library, research platform, mobile apps, and later AI tools trained only on human-verified data.

## Project plan

[`PROJECT_MASTER_PLAN.md`](PROJECT_MASTER_PLAN.md) is the single source of truth for architecture, database design, editorial workflow, and the release roadmap. Read it before making structural changes.

Current status: Master Plan v1.1, Phase 0/1 — dictionary platform foundation (Express + MySQL), admin/editorial tools, public website.

## Run locally

```bash
npm install
cp .env.example .env   # then fill in database and JWT values
npm start              # http://localhost:5000
npm test               # smoke tests (no database required)
```

Environment variables: `PORT`, `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `JWT_SECRET`. Never commit `.env`.

## Layout

- `server/` — Express backend: `auth/`, `admin/`, `controllers/`, `models/`, `routes/`, `config/`
- `database/` — MySQL migrations and schema notes
- `client/` — public website
- `admin/` — editorial/admin dashboard pages (served at `/admin`)
- `data/` — sample dictionary data and legacy logo asset
- `data/dictionary.json` — sample dictionary data; `data/font/` — Hanifi Rohingya font
- `documentation/` — technical and editorial documentation
- `api/` — API documentation
- `tests/` — smoke tests

## API

Versioned base path: `/api/v1` (legacy `/api` paths remain as aliases).

- `GET /api/v1` — health check
- `GET /api/v1/dictionary/:word` — search published entries by English word, Hanifi form, or Latin transliteration
- `POST /api/v1/auth/register`, `POST /api/v1/auth/login`
- `GET/POST/PUT /api/v1/admin/dictionary/...` — authenticated editorial endpoints

See [`api/README.md`](api/README.md) for details.

## Contributing language data

No dictionary entry is published without native-speaker review under the editorial workflow in the master plan. AI output and imported wordlists are never published unverified.
