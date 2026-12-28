# Rohingya Language Centre (RLC) — Project Master Plan

**Document version:** 1.1
**Status:** Architecture Phase — Revised, awaiting owner approval
**Date:** 28 December 2026
**Supersedes:** Version 1.0 (15 parts)
**Project type:** Enterprise web application, built in phased product releases
**Methodology:** Database-first development
**Architecture:** Modular enterprise architecture
**Owner:** Rohingya Language Centre (RLC)
**Single source of truth:** `PROJECT_MASTER_PLAN.md` in the project repository. This v1.1 text replaces the v1.0 text in that file once approved.

> **Naming decision:** The official spelling is **Rohingya Language Centre** ("Centre") in the brand, domain, documentation, and code. "Center" is not used.
>
> **Versioning decision:** *Document* version (this plan, 1.1) is separate from *product release* version (Release 1.0, 2.0, 3.0, 4.0). The two must never be conflated.

## Changelog — what v1.1 fixes

| # | v1.0 inconsistency | v1.1 fix |
|---|---|---|
| 1 | Dictionary was English-first; Rohingya stored as a meaning string | Bidirectional lexeme/sense model: English and Rohingya are both headwords (Part 5) |
| 2 | `word_senses` added in Part 5 but absent from Part 4; meanings pointed to the word, not the sense; sense fields undefined | `word_senses` fully defined in Part 4 and Part 5; meanings/examples attach to senses |
| 3 | Part of speech on both word and sense | Part of speech lives on the sense only |
| 4 | Latin (Romanized) Rohingya search required (Part 2) but no field or API support | Latin form is a first-class lexeme form; search API supports `en`, `rhg-hanifi`, `rhg-latin` |
| 5 | Only English IPA; no Rohingya pronunciation field | IPA and audio exist per lexeme form in both languages |
| 6 | Tables in Parts 11–12 missing from Part 4 blueprint | One unified table list in Part 4 covering all modules, each tagged with its release |
| 7 | Public website (Phase 3) before admin/editorial system (Phase 4) | Editorial/admin system is built before the public website (Part 15) |
| 8 | Mobile "Version 1.0" in Part 9 but Release 2.0 in Part 15; corpus/voice pages launching before corpus exists | One release map (Part 15); pages for unreleased modules stay hidden until their data exists |
| 9 | API example broke its own `{success, data}` envelope; no pagination | Corrected examples, pagination, and error format (Part 8) |
| 10 | Mixed status labels ("Remaining" / "FINAL" / "COMPLETE") | Single status line above; every part in this document is current |
| 11 | Architecture frozen before the model was tested with real entries | Freeze applies only after the Phase 0 validation gate (50 reviewed sample entries + Hanifi prototype) |
| 12 | "Private" licence vs public API, datasets, and community contribution | Licensing split into code / dictionary data / contributor content, with a decision gate before public launch (Part 2, Rule 19) |

---

# Part 1 — Project Identity & Vision

## Mission
To preserve, develop, digitize, and promote the Rohingya language by building the world's largest and most professional Rohingya language platform.

## Vision
To become the global digital home of the Rohingya language: reliable dictionaries, language resources, AI-powered tools, educational materials, and linguistic research for current and future generations.

## Long-term goals
- Build the world's largest English ↔ Rohingya dictionary, usable in both directions.
- Preserve and standardize the Hanifi Rohingya writing system, with Latin (Romanized) Rohingya supported for search and learning.
- Support Rohingya language learning worldwide.
- Build a multilingual language corpus with documented sources and consent.
- Develop AI-powered translation technologies trained only on human-verified data.
- Provide APIs for developers and researchers.
- Create Android, iPhone, and web applications.
- Preserve Rohingya culture through digital technology.
- Support researchers, linguists, educators, translators, and students.
- Build a platform capable of serving millions of users.

## Languages
- **Dictionary languages (Release 1.0):** English and Rohingya. Every Rohingya headword carries Hanifi script, Latin transliteration, IPA, and audio.
- **Interface languages (Release 1.0):** English and Rohingya Hanifi. All interface text is translatable; adding Bengali or other interface languages later must not require schema changes. An optional Bengali gloss field exists in the data model from the start.

## Project scope (by release — see Part 15 for the binding release map)
Professional dictionary · admin/editorial dashboard · public website · REST API · user accounts & community · corpus & voice library · research portal · Android/iPhone apps · AI platform.

## Development philosophy
RLC is long-term digital infrastructure, not a simple dictionary website. Every decision prioritizes scalability, security, maintainability, performance, internationalization, and future expansion — in that order, after correctness of the language data itself.

---

# Part 2 — Project Rules & Development Principles

1. **Database-first.** No backend, frontend, API, mobile, or AI module is built before its database design is finalized and approved.
2. **Design before coding.** Workflow, architecture, and requirements are approved before implementation.
3. **Validation before freeze.** The dictionary data model is validated in Phase 0 with at least 50 fully worked, native-speaker-reviewed sample entries (including multi-sense words) and a Hanifi rendering/search prototype on a low-end Android device. Only after that gate does the architecture freeze apply for Release 1.0, with exceptions only for critical security issues, critical database errors, or serious architectural bugs.
4. **Single source of truth.** This plan is the official specification. If documentation and implementation conflict, documentation is updated first. No feature exists without documentation. Table lists exist in exactly one place: Part 4.
5. **Modular development.** Each module has a single responsibility and communicates through defined interfaces.
6. **No duplicate data.** Foreign keys and normalization by default; denormalization only when intentionally approved for performance (search keys and sort keys are the approved exception).
7. **Security by default.** Password hashing, authentication, authorization, input validation, SQL-injection and XSS protection, secure headers, HTTPS in production.
8. **Role-based authorization.** Every action verifies permissions. No role has unrestricted access unless explicitly defined. Admin roles require two-factor authentication from Release 1.0.
9. **Scalability.** Design for millions of words, examples, audio files, and users without redesign.
10. **Performance.** Indexes where appropriate; optimized queries; reusable components.
11. **Internationalization.** English and Rohingya Hanifi interface in Release 1.0; all text translatable; right-to-left layout is a first-class requirement, not an afterthought.
12. **Search standards.** Users can search in English, Hanifi Rohingya, or Latin Rohingya, and always land on the complete entry. Search tolerates spelling variants via normalized search keys.
13. **Code quality.** Readable, maintainable, modular, consistent, documented. No temporary or unused code.
14. **GitHub workflow.** Every milestone committed with clear messages and a version tag.
15. **Documentation requirement.** Every major feature documented before implementation.
16. **Version policy.** Document versions (1.0, 1.1, …) track this plan. Product releases: 1.0 foundation dictionary platform; 2.0 mobile, user community, corpus; 3.0 AI; 4.0 global research platform. Patch/minor releases are fixes and compatible improvements.
17. **Long-term preservation.** Stability and preservation of the language outrank short-term convenience. Dictionary data must be exportable in open formats at all times.
18. **Professional standard.** Enterprise-level engineering serving researchers, educators, translators, students, developers, and the global Rohingya community.
19. **Licensing clarity.** Code, dictionary data, and contributor content are licensed separately. The code licence, the public dictionary-data licence, API terms, and contributor consent/licence terms (including voice recordings and withdrawal rights) must be decided and written down **before public launch**. Until then, no dataset or API access is promised publicly.
20. **Human authority over language.** No AI output, imported wordlist, or community suggestion becomes published language data without native-speaker review under the editorial workflow (Part 7).

---

# Part 3 — System Architecture & File Structure

```
Rohingya-Language-Centre/
├── client/          Public website (dictionary search, entry pages, language switch)
├── admin/           Editorial/admin dashboard (authenticated only)
├── server/          Backend: controllers, routes, models, middleware, services, validators
├── database/        schema.sql, seed data, migrations, ERD (backups live off-repo)
├── api/             OpenAPI spec, endpoint docs, Postman collection
├── mobile/          android/, ios/, shared/ (Release 2.0)
├── ai/              translation, OCR, speech, embeddings, datasets, models (Release 3.0)
├── corpus/          texts, sentences, audio, metadata (Release 2.0)
├── documentation/   database, backend, frontend, mobile, api, deployment, security, editorial
├── tests/           unit, integration, api, frontend, performance
├── .env             environment variables — never committed
├── .gitignore
├── package.json / package-lock.json
├── README.md
└── PROJECT_MASTER_PLAN.md
```

Rules:
- Every file belongs to exactly one folder; no duplicate or temporary folders. (v1.0's duplicated `admin/assets/icons` is removed.)
- Uploaded media (audio, images, documents) is **not** stored in the repository or under `client/assets`; it lives in object/file storage managed by the server (Part 14), with database records pointing to it.
- The frontend approach (framework vs static pages) is decided at the Phase 0 gate based on the Hanifi RTL prototype results, and recorded here before Phase 1. Whichever is chosen, pages are generated from the API, never hand-maintained copies of dictionary data.
- `documentation/editorial/` holds the Hanifi orthography/style guide and entry template — editorial standards are versioned like code.

---

# Part 4 — Database Blueprint

**Technology:** MySQL (development on Railway; production hosting decided before launch — Part 14). Relational design, normalization, foreign keys, indexed searching, integrity constraints, restricted database users, prepared statements, daily backups with off-site copies.

## The core model (new in v1.1)

The dictionary is **bidirectional**. English and Rohingya are both headword languages:

```
lexemes (one per headword, in one language)
  └── lexeme_forms   (Hanifi / Latin / IPA / variants, with sort_key + search_key)
  └── word_senses    (one per meaning; part of speech lives here)
        ├── sense_categories
        ├── examples            (attached to a sense, never to the whole word)
        └── sense_translations  (links an English sense ↔ a Rohingya sense)
lexeme_relationships (synonym / antonym / related / derived, typed)
word_forms           (grammatical forms of a lexeme: walk/walks/walking/walked)
audio / images       (attached to a lexeme form or a sense)
```

- "Bank" = one English lexeme, three senses (financial institution / river edge / storage), each sense translated to its own Rohingya lexeme/sense, each with its own examples. Searching the Rohingya Hanifi or Latin form lands on the Rohingya entry, which shows the English equivalents — the reverse direction works because Rohingya is a headword, not a string.
- v1.0's `dictionary_words` → replaced by `lexemes`; `rohingya_meanings` → replaced by Rohingya `lexemes` + `word_senses` + `sense_translations`; separate `synonyms/antonyms/related_words/derived_words` tables → one typed `lexeme_relationships` table.

## Unified table list (the only table list in this plan)

| Module | Tables | Release |
|---|---|---|
| System | `roles`, `users`, `user_profiles`, `audit_logs` | 1.0 (`user_profiles` minimal) |
| Dictionary core | `languages`, `categories`, `lexemes`, `lexeme_forms`, `word_senses`, `sense_categories`, `sense_translations`, `examples`, `lexeme_relationships`, `word_forms` | 1.0 |
| Media | `audio`, `images` | 1.0 |
| Editorial | `reports` (public error reports), `contributions` (suggestions/submissions with review status) | `reports` 1.0; `contributions` 2.0 |
| Public users | `favorites`, `search_history`, `notifications` | 2.0 |
| Corpus | `corpus_sources`, `corpus_texts`, `corpus_sentences`, `corpus_speakers`, `corpus_audio`, `corpus_categories` | 2.0 |
| AI | `translation_memory`, `ai_embeddings`, `speech_dataset`, `ocr_documents` | 3.0 |

Tables for later releases are **designed** now (so Release 1.0 does not paint itself into a corner) but **built** in their release. Any table named anywhere else in this plan must appear in this list; adding one means editing this table first.

## Key field definitions

**`lexemes`** — id, language_code (`en` / `rhg`), status (draft/in_review/published/archived), frequency_rank (core-vocabulary priority, nullable), created_by, created_at, updated_at.

**`lexeme_forms`** — id, lexeme_id, script (`hanifi` / `latin` / `ipa` / `english`), form_text, is_primary, is_variant (accepted spelling variant), dialect/region (nullable), sort_key (Hanifi collation order), search_key (normalized: case-folded, diacritic/variant-folded), status. *This table is where Latin transliteration and Rohingya IPA live.*

**`word_senses`** — id, lexeme_id, sense_order, part_of_speech (noun/verb/adjective/adverb/pronoun/preposition/conjunction/interjection/phrase/idiom/abbreviation/other), definition_en, definition_rhg_hanifi, definition_rhg_latin, gloss_bn (nullable), register (formal/informal/religious/medical/legal/…), usage_notes, etymology/source_citation, status, created_by, reviewed_by, created_at, updated_at.

**`sense_translations`** — id, source_sense_id, target_sense_id, equivalence_type (exact/near/partial/explanation-only), notes, status. Direction is stored once and read both ways.

**`examples`** — id, sense_id, example_en, example_rhg_hanifi, example_rhg_latin, source_citation, status. Examples belong to a sense, preventing multi-meaning confusion.

**`audio`** — id, lexeme_form_id (nullable), sense_id (nullable), file_url, speaker_id (nullable until corpus release), dialect, duration, format, consent_status, status. English and Rohingya pronunciation are separate records on their own forms.

**`images`** — id, lexeme_id (nullable), sense_id (nullable), file_url, alt_text_en, alt_text_rhg, licence/source, status.

**`categories`** — id, name_en, name_rhg_hanifi, name_rhg_latin, parent_id (hierarchy allowed), sort_order. Seed set includes Daily Life, Family, Food, Animals, Human Body, Health/Medical, Legal, Humanitarian, Education, Nature, Science, Technology, Religion, Culture, Society — medical/legal/humanitarian vocabulary is a deliberate RLC differentiator.

## Hanifi text engineering (new in v1.1)
- Store Hanifi in Unicode (Rohingya block), normalized to NFC on input; never store presentation-form hacks.
- `sort_key` implements the official Hanifi alphabet order defined in the orthography guide; database default collation is never trusted for Hanifi ordering.
- `search_key` folds accepted variants so variant spellings still find the entry, while the display form always shows the approved standard spelling.
- Rendering (RTL, mixed English/Hanifi lines, font fallback), input (on-screen Hanifi keyboard), and search are prototyped and tested on low-end Android in Phase 0, before the freeze.

## Version & security policy
After the Phase 0 gate, the Release 1.0 schema freezes; changes require a migration plan and a plan update. Encrypted credentials, separate database users (application/admin/backup, never root in production), prepared statements, access logging, daily backups retained off-site.

---

# Part 5 — Dictionary System Specification

## Entry structure (what a published entry shows)
For either direction: headword (Hanifi + Latin + IPA for Rohingya; spelling + IPA for English), audio, senses in order — each with part of speech, definitions, translations, register/domain labels, examples with audio where available — plus synonyms, antonyms, related and derived words, grammatical forms, category, and images.

## Editorial quality rules
- A sense is publishable only after translation review, Hanifi spelling review against the orthography guide, audio review, and image/licence review.
- Every sense and example carries a source citation (native-speaker elicitation, named contributor, or licensed source). Imported wordlists are never published without permission and review.
- Disputed spellings are decided by the orthography guide; the decision and its reason are recorded, and losing variants are kept as searchable variants, not deleted.

## Content plan (new in v1.1)
- **Phase 0:** orthography/style guide v1, entry template, 50 sample entries.
- **Release 1.0 launch target (proposed, owner to approve):** 1,000–3,000 core entries with Hanifi + Latin + IPA, examples for core senses, and Rohingya audio for at least the core vocabulary; priority categories: daily life, family, health/medical, education, humanitarian/legal basics.
- Growth after launch is measured in *reviewed published senses and audio coverage*, not raw imported rows.

## Search behaviour
Exact match → form match (any script) → sense/meaning match → related words → (Release 3.0) AI semantic search. Results always open the complete entry.

---

# Part 6 — Public Website Specification

Pages at Release 1.0: Home, Dictionary (search + entry pages), About, Contact, Support, Privacy, Terms. Corpus, Research, and Voice Library pages are **added in Release 2.0 when their data exists**; until then, voice content is reachable through dictionary entries, and no empty placeholder pages are published.

- Interface in English and Rohingya Hanifi, switchable on every page, full RTL layout in Hanifi mode.
- Home: header, hero search ("Search the Rohingya Language"), feature sections, live statistics only (real counts from the database, never placeholder numbers), footer.
- Dictionary search accepts English, Hanifi, and Latin input, with an on-screen Hanifi keyboard.
- Requirements: responsive, fast on slow connections, accessible (WCAG 2.2 AA target; audio-first paths for low-literacy users), secure, SEO-friendly, mobile-friendly.
- Future-compatible: AI assistant, voice search, learning features, contributions, dictionary downloads — each gated by its release in Part 15.

---

# Part 7 — Admin & Editorial Dashboard Specification

Built **before** the public website (Phase 2, Part 15), because it is the tool that creates and reviews everything the website publishes.

Roles: Owner → Super Admin → Dictionary Manager → Dictionary Editor → Translator → Reviewer → Audio Editor → Image Editor → Registered User → Guest. Permissions follow v1.0's role table, with these changes: two-factor authentication is mandatory for all admin roles in Release 1.0; deletion is soft-delete/archive with audit trail (hard delete is Owner-only); a reviewer cannot approve their own submissions.

Workflow: Editor creates lexeme/senses → Translator adds Rohingya forms, definitions, examples → Audio/Image editors attach media → Reviewer checks spelling, translation, audio, licence → Approved sense becomes public. Reports from the public enter the same queue with status tracking (pending → under review → fixed/rejected). Every action is audit-logged (user, action, module, timestamp, IP).

---

# Part 8 — REST API Specification

REST, JSON, Node.js + Express, MySQL, JWT authentication, versioned at `/api/v1/`; breaking changes require `/api/v2/`.

Key endpoints: `POST /auth/register`, `POST /auth/login`, `POST /auth/logout`, `GET /auth/me`, `POST /auth/password-reset` (new), `GET /dictionary/search?q=&lang=en|rhg-hanifi|rhg-latin&category=&page=&per_page=`, `GET /dictionary/lexemes/:id`, `POST/PUT/DELETE /dictionary/lexemes/:id` (role-gated), `GET/POST/PUT/DELETE /categories`, `POST /media/audio`, `POST /media/image`, `GET /corpus/...` (Release 2.0), `POST /reports`, `GET /search` (advanced; AI-backed in Release 3.0).

**Response standard — no exceptions:**
```json
{ "success": true, "data": { "results": [ ], "page": 1, "per_page": 20, "total": 0 } }
{ "success": false, "error": { "code": "VALIDATION_ERROR", "message": "…" } }
```
Example search response item: `{ "lexeme_id": 123, "language": "rhg", "forms": { "hanifi": "…", "latin": "…", "ipa": "…" }, "senses": [ { "part_of_speech": "noun", "definition_en": "…", "translations": [ ] } ] }` — real Hanifi text from the database, never placeholders in production examples.

Security: JWT with expiry and refresh handling, per-request role/permission checks, input validation, upload type/size limits, rate limiting, request logging. OpenAPI spec and endpoint/auth docs are required deliverables. Public API access and terms follow the licensing decision (Rule 19).

---

# Part 9 — Mobile Application Specification *(Release 2.0)*

Android and iPhone apps consume the REST API only; they never connect to the database directly. (v1.0 called mobile "Version 1.0" here and Release 2.0 in the roadmap; v1.1 resolves this: **mobile is Release 2.0**, designed now, built then.)

Principles: simple, fast, accessible, low-data, offline-capable, bilingual (English/Hanifi, RTL). Screens: splash, home/search, dictionary results, word detail, voice library, corpus, research, about, support. Optional accounts (favorites, history) arrive with the user platform in the same release. Offline dictionary packages are versioned, signed downloads of published data only. Must run acceptably on low-end devices, slow connections, and limited storage. Future: AI translation, voice recognition, Hanifi OCR, lessons, offline assistant (Release 3.0+).

---

# Part 10 — AI System Specification *(Release 3.0)*

AI never replaces the dictionary, corpus, or human experts. Sequence: dictionary → corpus → voice data → training data → AI applications. Training data is human-verified only: reviewed entries, verified translations, approved audio, quality-controlled corpus, all with permission status checked (personal data, copyright, contributor consent) before use.

Modules in order: AI search (semantic) → translation assistance (AI suggestion → human review → correction → approved data) → Hanifi OCR → speech recognition → speech generation → language assistant. Safety rules: AI must not invent meanings, change Hanifi spelling without verification, replace experts, or publish unverified output; every output is approvable, editable, or rejectable. Models are versioned separately (RLC-AI 1.0, 2.0, …) with documented evaluation.

---

# Part 11 — Corpus & Research Platform Specification *(Release 2.0)*

Corpus types: written, sentence, conversational, audio, historical. Every collection documents source, collection method, contributor, usage permission, and date collected — no undocumented material enters the corpus. Speaker records hold only necessary data (optional name/age range/gender, region, consent status) with privacy protected and withdrawal honoured.

Quality workflow: contribution → verification → correction → approval → publication. Access levels: public (published materials), researcher (approved datasets under the licensing terms), administrator (all). Dataset preparation for AI: cleaned, verified, organized, documented. Corpus versions are tracked separately (RLC Corpus 1.0, 2.0, …). Tables are those listed in Part 4 — `corpus_sources`, `corpus_texts`, `corpus_sentences`, `corpus_speakers`, `corpus_audio`, `corpus_categories`.

---

# Part 12 — User Account & Community System Specification

Release 1.0 ships staff accounts only (Part 7) plus public error reporting (`reports`). Public accounts arrive in Release 2.0: guests search and listen; registered users save favorites, keep search history, submit suggestions and reports; approved contributors submit words, sentences, audio, and images — all reviewed before publication; researchers access approved corpus/datasets.

Account requirements whenever accounts exist: email verification, password reset, profile with language preference, account/data export and deletion, and clear privacy terms. Contribution status flow: pending → under review → approved/rejected, with reviewer recorded. Community rules: accuracy, respect for language and culture, no harmful content, respect privacy. Moderation can remove content and suspend accounts. Tables per Part 4: `users`, `user_profiles`, `favorites`, `search_history`, `suggestions`→ folded into `contributions`, `reports`, `notifications`. *(v1.1 removes the duplicate `suggestions` table; suggestions are a contribution type.)*

---

# Part 13 — Security, Privacy & Data Protection Specification

Security by default, least privilege, layered defence (user → application → API → database → infrastructure). Passwords hashed with bcrypt; JWTs carry identity, role, and expiry; every protected action checks identity, role, and permission. Admin two-factor authentication from Release 1.0. Separate production database users (application/admin/backup; never root), prepared statements, encrypted connections, access monitoring. HTTPS everywhere; rate limiting; upload validation (type, size, storage isolation; malware scanning when feasible). Audit logging of logins, dictionary changes, approvals, role changes, deletions — with user, action, module, time, IP.

Backups: database daily, files weekly, full archive monthly, with at least one off-site/immutable copy and a tested restore procedure. Privacy: collect only necessary data; protect user and contributor data; honour consent and withdrawal, especially voice recordings; private corpus material is never published; account export/deletion supported. Incident response: identify → stop damage → secure → restore → document.

---

# Part 14 — Deployment, Hosting & Infrastructure Specification

Environments: development (local/Codespaces; Railway + MySQL for backend/database/API testing), testing (bugs, security, performance, Hanifi rendering), production (public platform). Production hosting, cost, and data location are decided before launch against written requirements — Railway is a development choice, not an automatic production decision.

Backend Node.js + Express with secure environment variables (`.env`, never committed: `PORT`, `DATABASE_HOST/PORT/NAME/USER/PASSWORD`, `JWT_SECRET`, plus storage and mail credentials), automatic restart, logging, monitoring. Media in object/file storage with backup and access control — not in the git repository. Website behind HTTPS with CDN; admin on a protected subdomain. CI/CD: GitHub → tests → approval → production, with version tags per milestone. Domain target: `rohingyalanguagecentre.org` (availability and ownership to confirm) with `info@`, `support@`, `research@`, `admin@` mailboxes. Monitoring covers server, application, and database. Scaling stages: single server → separated services → load-balanced/distributed. Disaster recovery and backup levels as in Part 13, with restore tested, not assumed.

---

# Part 15 — Development Roadmap & Release Map *(binding)*

Foundation first, quality over speed, long-term compatibility. If any other part disagrees with this release map, this part wins and the other part is corrected.

| Phase | Goal | Release |
|---|---|---|
| 0 — Editorial & Hanifi validation | Orthography/style guide, entry template, 50 reviewed sample entries, Hanifi RTL/keyboard/search prototype on low-end Android, licensing & frontend decisions | Pre-1.0 gate |
| 1 — Foundation | Repository structure, database (Release 1.0 tables), backend, staff authentication incl. 2FA, basic API | 1.0 |
| 2 — Admin & editorial system | Roles, dictionary workflow, review queue, reports, media management, audit | 1.0 |
| 3 — Dictionary content build | Core entries toward the launch target, audio recording, category coverage | 1.0 |
| 4 — Public website | Home, dictionary search/entry (English/Hanifi/Latin), about/contact/support, privacy/terms | 1.0 |
| 5 — User platform | Public accounts, favorites, history, suggestions/contributions, notifications | 2.0 |
| 6 — Mobile applications | Android + iPhone, offline dictionary packages | 2.0 |
| 7 — Corpus & voice/research platform | Corpus ingestion with consent, voice library, research portal, dataset access | 2.0 |
| 8 — AI development | Semantic search, translation assistance, OCR, speech, assistant | 3.0 |
| 9 — Global research platform | Academic partnerships, publications, large-scale dataset sharing | 4.0 |

**Release definitions**
- **1.0 Foundation:** database, backend, admin/editorial, dictionary at launch target, public website, basic API, security, backups/exports, documentation. Complete when all of those work *and* the launch content target is met — software alone is not completion.
- **2.0 Expansion:** user platform, mobile apps, corpus/voice/research.
- **3.0 AI:** translation, OCR, speech, assistant.
- **4.0 Global:** advanced research tools, partnerships, large-scale AI.

**Governance:** Until a foundation/board exists, the Owner holds decision rights and records major decisions in this plan's changelog. The future structure remains RLC Foundation → Executive Board → Technology Team / Language Experts / Researchers → Community Contributors. Budget, funding model, legal entity, and domain/trademark ownership are open decisions (below) with owners and dates to be set — they are not assumed solved.

**Long-term vision:** 10 years — complete Rohingya language ecosystem; 50 years — historical archive and preservation institution; 100 years — permanent digital institution. Preserve → Teach → Research → Advance → Protect.

---

## Open decisions for the owner (not silently assumed)

1. Approve the Release 1.0 launch target (entry count, audio coverage, priority categories).
2. Licensing: code licence, dictionary-data licence, API terms, contributor/voice consent terms — before public launch.
3. Frontend approach, decided from the Phase 0 Hanifi prototype.
4. Production hosting, budget, and funding model.
5. Domain confirmation/registration and legal entity.
6. Who reviews alongside the owner, so no entry is approved by its own author.

*End of Master Plan v1.1 — Architecture Phase, awaiting owner approval.*
