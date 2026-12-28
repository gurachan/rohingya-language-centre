# RLC Hanifi Orthography & Style Guide — Outline

**Version:** 0.1 outline (Phase 0 draft, 28 December 2026)
**Status:** Outline for owner approval. The rules themselves are decided by native speakers through the process in §12 — this document defines what must be decided, in what order, and how each decision is recorded.

The orthography guide is the dictionary's spelling authority. The [entry template](ENTRY_TEMPLATE.md) says every entry needs an official Hanifi spelling, a Latin transliteration, and IPA; this guide defines how those are determined so that 1,000 entries written by different editors still spell the same word the same way.

**Ground facts (verified):** Hanifi Rohingya is written right-to-left, is encoded in Unicode block U+10D00–U+10D3F (50 assigned code points: consonant letters, vowel letters, marks, and digits), and ISO 639-3 language code is `rhg`. Published sources disagree on some letter names and Latin equivalents — which is precisely why RLC needs its own decided standard rather than copying any single website.

---

## 1. Principles

Decisions to record first, because every later rule follows from them:

- [ ] **Phonemic or traditional?** Spell as pronounced, or preserve historical/loanword spellings?
- [ ] **One word, one spelling:** the dictionary headword spelling is the standard; variants are recorded, not competing.
- [ ] **Whose Rohingya?** Which regional variety is the reference pronunciation for spelling and audio, and how are other varieties labelled?
- [ ] **Learnability:** rules should be teachable to children and new readers in the camps and diaspora.
- [ ] **Digital-first:** every rule must work with Unicode text, search, sorting, and keyboards (§10–§11).

## 2. The alphabet

A table to complete and approve, one row per character:

| Hanifi | Unicode | Letter name (Hanifi) | Letter name (Latin) | IPA | Latin equivalent | Example word (Hanifi / Latin / English) | Audio |
|--------|---------|----------------------|---------------------|-----|------------------|------------------------------------------|-------|
| … | U+10D.. | | | | | | |

Decisions:

- [ ] Official **alphabet order** for teaching, sorting, and browse-by-letter (may differ from Unicode code-point order)
- [ ] Which characters are **letters** vs **marks** (vowel signs, sakin/sukun, tone and nasalization marks) in RLC teaching
- [ ] Letter **names** as RLC will teach them (sources differ; RLC chooses and records)
- [ ] Initial / medial / final **shapes** chart for learners

## 3. Vowels, tone, and marks

- [ ] The vowel inventory RLC recognizes, and the Hanifi letter/mark for each
- [ ] Long vs short vowels: how written, minimal-pair examples
- [ ] Diphthongs: spelling rules
- [ ] **Tone**: whether and how tone is marked in dictionary headwords vs running text
- [ ] **Nasalization** and other marks: when required, when optional
- [ ] **Sakin/sukun** (bare consonant): when it must be written, when omitted
- [ ] Gemination (doubled consonants): spelling rule

## 4. Consonant spelling rules

- [ ] Consonant clusters and syllable-final consonants
- [ ] Sounds with more than one possible letter: the deciding rule and word list
- [ ] Letters used mainly in loanwords: keep, adapt, or replace (§7)

## 5. Word structure

- [ ] Word boundaries: what is written joined vs separate (particles, postpositions, auxiliaries)
- [ ] Compound words and hyphenation
- [ ] Affixes: how prefixes/suffixes attach in spelling
- [ ] Reduplication spelling
- [ ] Clitics and contractions in spoken forms: dictionary form vs spoken form

## 6. Latin (Romanized) transliteration

The Latin headword must be derivable from the Hanifi by rule, so search works in both scripts.

- [ ] One-to-one mapping table: Hanifi character → Latin letters (including digraphs like *ch*, *th*, *dh* if adopted)
- [ ] Vowel letters and length marking in Latin
- [ ] Tone/nasalization marking in Latin (accents? apostrophe? unmarked?)
- [ ] **Capitalization**: sentence-initial and proper nouns in Latin text; headwords lowercase
- [ ] Apostrophes and special characters: allowed set, keyboard-friendliness on phones
- [ ] Reversibility test: Latin → Hanifi conversion must be unambiguous for headwords; list exceptions

## 7. Loanwords and names

- [ ] Arabic/religious vocabulary: Hanifi spelling policy
- [ ] Bengali, Burmese, Urdu, and English loanwords: adapt to Rohingya sounds or keep source spelling?
- [ ] Personal names and place names: spelling and Latin capitalization
- [ ] New technical terms (medical, legal, humanitarian): coin, borrow, or transliterate — decision process

## 8. Punctuation, numbers, and dates

- [ ] Sentence punctuation in Hanifi text (full stop, question, exclamation, comma, quotes)
- [ ] Digits: Hanifi digits vs Western digits in dictionary, examples, and corpus
- [ ] Dates, times, money, and measurements in example sentences

## 9. Variants and disputed spellings

- [ ] How a variant is recorded in an entry (entry template §2) and shown to users
- [ ] Regional variants: labelling policy
- [ ] **Dispute process**: who decides, what evidence counts (speaker consultation, corpus frequency, historical texts), how the decision and dissent are recorded
- [ ] Changing an approved spelling: versioning, redirects from the old spelling in search, changelog

## 10. Sorting, search, and normalization (engineering rules)

- [ ] **Collation order** for Hanifi browse/sort (from §2 alphabet order), implemented as a sort key — never raw code points
- [ ] **Normalization**: store text in Unicode NFC; define handling of optional marks in storage vs display
- [ ] **Search keys**: variant-tolerant matching (with/without optional marks, Latin with/without accents)
- [ ] Right-to-left rendering rules for mixed Hanifi/Latin/English text, numbers, and punctuation
- [ ] Font requirements: a licensed Hanifi font with correct shaping, tested on low-end Android (the repository's current font file is empty and must be replaced)

## 11. Keyboard and input

- [ ] Reference keyboard layout for Hanifi on Android (letter order, long-press marks)
- [ ] Latin input method expectations (autocorrect must not "fix" Rohingya words into English)
- [ ] Editor input tools in the admin panel: on-screen Hanifi keyboard, transliteration helper with human confirmation

## 12. Governance

- [ ] Who approves this guide and future amendments (owner + named reviewers; at least two native speakers)
- [ ] Consultation: how community speakers are asked, and how their input is credited
- [ ] Versioning: guide version recorded on every entry's editorial record, so entries can be re-checked when rules change
- [ ] Review cycle: scheduled re-examination after the 50 sample entries, then after Release 1.0

## 13. Worked examples and test set

- [ ] 20–30 example words demonstrating every rule above, each with Hanifi, Latin, IPA, audio, and English gloss
- [ ] A "hard cases" list: disputed spellings, loanwords, homographs, tone pairs — decided and documented
- [ ] The 50 Phase 0 sample entries double as the guide's first test: every spelling question they raise is answered in the guide or logged as an open decision

---

### Sources consulted for this outline

- Unicode Consortium, Hanifi Rohingya code chart (U+10D00–U+10D3F)
- Pandey (2015), *Proposal to encode the Hanifi Rohingya script in Unicode* (L2/15-278)

Published letter names and Latin equivalents differ between sources; RLC records its own decisions in §2 and §6 rather than adopting any source uncritically.
