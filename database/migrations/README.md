# Database migrations

## Fresh install

Use [`../schema.sql`](../schema.sql). It is the reconciled schema (migrations 001–010 plus 011) in dependency order, with no hard-coded database name.

## Existing database

Apply only the migrations you have not run yet, in order. The newest is:

- `011_add_latin_transliteration.sql` — adds `dictionary_words.rohingya_latin_word` and search indexes. **Run this before deploying code that selects the Latin column.**

## Known ordering issue

Migration `004` creates `examples` with a foreign key to `dictionary_meanings`, which is created in migration `009`. Running 001–010 strictly in numeric order on an empty database therefore fails at 004. The working order is:

`001, 002, 003, 009, 004, 005, 006, 007, 008, 010, 011`

Migration `010` is intentionally empty and kept for numbering history.

## Future

The Master Plan v1.1 lexeme/sense model (`lexemes`, `lexeme_forms`, `word_senses`, `sense_translations`) will arrive as a later migration with a data migration from `dictionary_words` / `dictionary_meanings`. Until then, this schema describes the current application exactly.
