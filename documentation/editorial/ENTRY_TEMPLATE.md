# RLC Dictionary Entry Template

**Version:** 0.1 (Phase 0 draft, 28 December 2026)
**Status:** Awaiting owner approval. No entry is published as authoritative until this template and the Hanifi orthography guide are approved.

This template defines one publishable dictionary entry. It works in both directions — English → Rohingya and Rohingya → English — because every headword, English or Rohingya, is a lexeme with its own senses (Master Plan v1.1, Part 4). It also maps onto the current database (`dictionary_words` + `dictionary_meanings` + `examples`) so Phase 0 sample entries can be entered today and migrated later without rework.

---

## 1. The entry at a glance

| # | Field | Required to publish? | Notes |
|---|-------|----------------------|-------|
| 1 | English headword | Yes | Lowercase unless a proper noun |
| 2 | Rohingya headword (Hanifi) | Yes | Official spelling per the orthography guide |
| 3 | Rohingya headword (Latin) | Yes | Romanized spelling; searchable |
| 4 | Rohingya IPA | Yes for core entries | Pronunciation of the Rohingya headword |
| 5 | English IPA (UK / US) | Optional | Helpful for Rohingya learners of English |
| 6 | Category | Yes | One primary category (see §6) |
| 7 | Senses (1 or more) | Yes | Each sense has its own part of speech and definition |
| 8 | Example sentence per core sense | Yes for core entries | English + Hanifi (+ Latin) |
| 9 | Rohingya audio | Yes for core entries | Native-speaker recording of the headword |
| 10 | Variants | If they exist | Accepted alternative spellings/pronunciations |
| 11 | Relationships | If they exist | Synonyms, antonyms, related and derived words |
| 12 | Word forms | If irregular | Plurals, verb forms, comparatives, etc. |
| 13 | Usage labels | If applicable | Formal, informal, regional, medical, legal… |
| 14 | Bengali gloss | Optional | One-line Bengali equivalent, helps local learners |
| 15 | Etymology / origin note | Optional | Only when a reliable source exists |
| 16 | Source citation | Yes | Where the entry's data came from (see §8) |
| 17 | Editorial record | Yes | Author, reviewer, status, dates (see §9) |

**Core entry** = one of the launch-target vocabulary (Master Plan v1.1: 1,000–3,000 entries). Core entries must be complete. Non-core entries may publish without audio/IPA and be completed later, but never without fields 1–3, 6–7, 16–17.

---

## 2. Headwords and forms

- **English headword:** dictionary form (singular noun, base verb). Homographs (same spelling, unrelated meanings, e.g. *bank* river / *bank* money) are separate entries with numbered headwords: `bank¹`, `bank²`.
- **Hanifi headword:** the official spelling decided by the orthography guide. If the community uses more than one spelling, the official one is the headword and the others are recorded as **variants** — never silently discarded.
- **Latin headword:** the Romanized form of the same word, following the Latin spelling rules in the orthography guide. It must be the transliteration of the Hanifi headword, not a different word.
- **IPA:** Rohingya pronunciation in IPA, written between slashes: `/…/`. English IPA is recorded separately for UK and US where they differ.
- **Slug:** generated from the English headword (`water`, `drinking-water`); homographs get `bank-1`, `bank-2`. Slugs never change after publication.

---

## 3. Senses

A sense is one meaning of the headword. Rules:

1. **Part of speech belongs to the sense**, not the entry. A word that is both noun and verb has senses of both kinds.
2. Senses are ordered by frequency: most common meaning first.
3. Each sense has:
   - **Part of speech** from the controlled list in §5
   - **English definition** — written in simple English, one or two sentences, defining rather than translating. Start lowercase, no full stop at the end (Oxford style), e.g. *the clear liquid that falls as rain*
   - **Hanifi meaning** — the Rohingya equivalent for this sense (may differ per sense)
   - **Latin meaning** — Romanized form of the Hanifi meaning
   - **Bengali gloss** (optional)
   - **Usage labels** (optional, §7)
   - **Example sentences** (§4)
4. If the English and Rohingya words do not match sense-for-sense, record the senses honestly on each side and link the ones that correspond. Never force a false one-to-one match.

---

## 4. Example sentences

- At least **one example per core sense**, showing the word used naturally.
- Each example has three lines: **English**, **Hanifi**, **Latin**.
- Examples must be original or properly licensed — never copied from another dictionary.
- Keep examples short, culturally appropriate, and free of names of real people.
- The headword (or its inflected form) must appear in the example.
- Example translations are reviewed like definitions: a second native speaker checks the Hanifi line.

---

## 5. Parts of speech (controlled list)

Use only these values, so entries stay consistent and searchable:

`noun`, `verb`, `adjective`, `adverb`, `pronoun`, `preposition`, `conjunction`, `interjection`, `determiner`, `numeral`, `phrase`, `prefix`, `suffix`, `proper noun`

Grammar notes (countable/uncountable, transitive/intransitive, plural form, verb forms) go in the sense's grammar field when relevant.

---

## 6. Categories

One primary category per entry; secondary categories allowed.

`Daily Life`, `Family`, `Food`, `Animals`, `Human Body`, `Health`, `Education`, `Culture`, `Religion`, `Nature`, `Home`, `Work`, `Travel`, `Law & Rights`, `Humanitarian`, `Emotions`, `Actions`, `Description`, `Time & Numbers`, `Places`

Launch priority (Master Plan v1.1): Daily Life, Family, Health, Education, Humanitarian, Law & Rights.

---

## 7. Usage labels

Mark senses where needed: `formal`, `informal`, `spoken`, `written`, `regional`, `old-fashioned`, `medical`, `legal`, `religious`, `children's`, `offensive` (with a usage note explaining context). Labels protect learners from using a word in the wrong setting.

---

## 8. Sources and honesty rules

Every entry records where its data came from. Acceptable sources, in order of preference:

1. **Native-speaker knowledge** — recorded with the speaker's name/ID (with consent)
2. **Fieldwork / community elicitation** — date and place recorded
3. **Published sources** — full citation; spelling/pronunciation checked against native speakers before adoption
4. **Corpus evidence** — link to the corpus text

Rules:

- **No entry is copied from another dictionary** (Oxford, Cambridge, Rohingya.co, etc.). Definitions and examples are written by RLC editors.
- **AI may draft, never decide.** AI-suggested spellings, definitions, or examples are marked as drafts and must be verified by a native speaker before review. Unverified AI text is never published.
- If a spelling or meaning is **disputed**, the entry records the dispute in an editor's note and stays in `in_review` until the orthography guide process decides.
- Audio and images need a **licence/consent record**: who recorded it, when, and permission to publish.

---

## 9. Editorial workflow

Statuses: `draft` → `in_review` → `approved` → `published` (plus `archived` for retired entries).

1. **Author** creates the entry as `draft` and completes all required fields.
2. Author submits → `in_review`.
3. **Reviewer** (never the author) checks the review checklist (§11) and either approves or returns it with comments.
4. **Publisher** (owner/super admin) publishes approved entries.
5. Every change after publication creates a new revision; the published version history is kept.

---

## 10. Worked example

Using the sample already in the repository (`database/test-word.sql`). Fields marked `TODO` still need native-speaker confirmation — that is exactly what Phase 0 review is for.

```json
{
  "english_headword": "water",
  "rohingya_hanifi": "𐴝𐴢𐴣𐴝",
  "rohingya_latin": "TODO — confirm Latin spelling",
  "rohingya_ipa": "TODO — record from native pronunciation",
  "ipa_uk": "/ˈwɔːtə/",
  "ipa_us": "/ˈwɔːtər/",
  "category": "Food",
  "senses": [
    {
      "order": 1,
      "part_of_speech": "noun",
      "grammar": "uncountable",
      "english_definition": "the clear liquid that falls as rain and fills rivers and seas",
      "hanifi_meaning": "𐴝𐴢𐴣𐴝",
      "latin_meaning": "TODO",
      "examples": [
        {
          "english": "I drink water.",
          "hanifi": "𐴃𐴢 𐴐𐴦𐴝 𐴝𐴢𐴣𐴝",
          "latin": "TODO"
        }
      ]
    }
  ],
  "audio": "TODO — native-speaker recording required for core entry",
  "source": "RLC sample entry (repository test data); spelling to be re-verified in Phase 0",
  "status": "draft"
}
```

---

## 11. Review checklist (reviewer signs each line)

- [ ] Hanifi spelling matches the orthography guide (or variant is recorded)
- [ ] Latin spelling is the correct transliteration of the Hanifi
- [ ] IPA matches the audio / native pronunciation
- [ ] Part of speech is correct for every sense
- [ ] English definition is accurate, simple, and original (not copied)
- [ ] Hanifi meaning matches this sense, not just the headword
- [ ] Example sentences are natural in both languages and contain the headword
- [ ] Audio is clear, correctly pronounced, and consent/licence is recorded
- [ ] Category and usage labels are right
- [ ] Source citation is present and honest
- [ ] No unverified AI-generated text remains

---

## 12. Mapping to the current database

| Template field | Current table.column | Future (v1.1 lexeme model) |
|---|---|---|
| English headword | `dictionary_words.english_word` | `lexemes` (en) + `lexeme_forms` |
| Hanifi headword | `dictionary_words.rohingya_hanifi_word` | `lexemes` (rhg) + `lexeme_forms` (Hanifi) |
| Latin headword | `dictionary_words.rohingya_latin_word` (migration 011) | `lexeme_forms` (Latin) |
| English IPA | `dictionary_words.ipa_uk / ipa_us` | `lexeme_forms.ipa` |
| Rohingya IPA | — (add with lexeme migration) | `lexeme_forms.ipa` |
| Category | `dictionary_words.category_id` | `categories` link |
| Sense: POS, definition, Hanifi meaning | `dictionary_meanings` | `word_senses` + `sense_translations` |
| Examples | `examples` (by `meaning_id`) | `examples` (by `sense_id`) |
| Synonyms/antonyms/related/derived/forms | separate tables | `lexeme_relationships` (typed) |
| Audio / images | `audio` / `images` | media tables with licence records |
| Status | `dictionary_words.status` | editorial workflow fields |

---

## 13. Phase 0 sample-entry sheet

For the 50 sample entries, collect one row per entry with these columns (spreadsheet or admin panel):

`english_headword | hanifi | latin | rohingya_ipa | category | part_of_speech | english_definition | hanifi_meaning | example_english | example_hanifi | example_latin | audio_file | source | author | reviewer | status`

Choose the 50 to stress-test the template: include nouns, verbs, adjectives; a homograph; a word with several senses; a phrase; words from Health and Humanitarian categories; and any word whose spelling is disputed.
