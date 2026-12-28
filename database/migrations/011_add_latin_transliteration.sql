-- ==========================================
-- 011 LATIN TRANSLITERATION + SEARCH INDEXES
-- Rohingya Language Centre
-- ==========================================
-- Master Plan v1.1 requires search in English, Hanifi
-- Rohingya, and Latin (Romanized) Rohingya. This adds the
-- Latin headword field and indexes for all three.
-- Run this before deploying code that selects
-- rohingya_latin_word.

ALTER TABLE dictionary_words
    ADD COLUMN rohingya_latin_word VARCHAR(255) NULL
        AFTER rohingya_hanifi_word,
    ADD INDEX idx_dictionary_english (english_word),
    ADD INDEX idx_dictionary_hanifi (rohingya_hanifi_word),
    ADD INDEX idx_dictionary_latin (rohingya_latin_word);
