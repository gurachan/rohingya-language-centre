-- ==========================================
-- 004 DICTIONARY DETAILS
-- Rohingya Language Centre
-- Dictionary V1
-- ==========================================

-- ==========================================
-- EXAMPLES
-- Each example belongs to a specific meaning.
-- ==========================================

CREATE TABLE examples (

    id INT AUTO_INCREMENT PRIMARY KEY,

    meaning_id INT NOT NULL,

    english_example TEXT NOT NULL,

    hanifi_example TEXT NOT NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_example_meaning
        FOREIGN KEY (meaning_id)
        REFERENCES dictionary_meanings(id)
        ON DELETE CASCADE
        ON UPDATE CASCADE

);


-- ==========================================
-- SYNONYMS
-- ==========================================

CREATE TABLE synonyms (

    id INT AUTO_INCREMENT PRIMARY KEY,

    word_id INT NOT NULL,

    synonym VARCHAR(255) NOT NULL,

    CONSTRAINT fk_synonym_word
        FOREIGN KEY (word_id)
        REFERENCES dictionary_words(id)
        ON DELETE CASCADE
        ON UPDATE CASCADE

);


-- ==========================================
-- ANTONYMS
-- ==========================================

CREATE TABLE antonyms (

    id INT AUTO_INCREMENT PRIMARY KEY,

    word_id INT NOT NULL,

    antonym VARCHAR(255) NOT NULL,

    CONSTRAINT fk_antonym_word
        FOREIGN KEY (word_id)
        REFERENCES dictionary_words(id)
        ON DELETE CASCADE
        ON UPDATE CASCADE

);


-- ==========================================
-- RELATED WORDS
-- ==========================================

CREATE TABLE related_words (

    id INT AUTO_INCREMENT PRIMARY KEY,

    word_id INT NOT NULL,

    related_word VARCHAR(255) NOT NULL,

    CONSTRAINT fk_related_word
        FOREIGN KEY (word_id)
        REFERENCES dictionary_words(id)
        ON DELETE CASCADE
        ON UPDATE CASCADE

);


-- ==========================================
-- DERIVED WORDS
-- ==========================================

CREATE TABLE derived_words (

    id INT AUTO_INCREMENT PRIMARY KEY,

    word_id INT NOT NULL,

    derived_word VARCHAR(255) NOT NULL,

    CONSTRAINT fk_derived_word
        FOREIGN KEY (word_id)
        REFERENCES dictionary_words(id)
        ON DELETE CASCADE
        ON UPDATE CASCADE

);


-- ==========================================
-- WORD FORMS
-- ==========================================

CREATE TABLE word_forms (

    id INT AUTO_INCREMENT PRIMARY KEY,

    word_id INT NOT NULL,

    word_form VARCHAR(255) NOT NULL,

    CONSTRAINT fk_word_form_word
        FOREIGN KEY (word_id)
        REFERENCES dictionary_words(id)
        ON DELETE CASCADE
        ON UPDATE CASCADE

);