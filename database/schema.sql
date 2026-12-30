-- ==========================================
-- Rohingya Language Centre (RLC)
-- Database Schema — reconciled 28 December 2026
-- ==========================================
-- Canonical fresh-install schema. It matches migrations
-- 001-010 plus 011 (Latin transliteration + search indexes),
-- in dependency order. Note: migration 004 references
-- dictionary_meanings (009), so running migrations strictly
-- in numeric order on an empty database fails; use this file
-- for fresh installs, or the order in migrations/README.md.
--
-- The Master Plan v1.1 lexeme/sense model is a future
-- migration; this schema describes the current application.
-- No database is selected here: choose it in your client
-- or hosting provider (DB_NAME in .env).

SET NAMES utf8mb4;


-- ---- 001_create_users.sql ----

-- ==========================================
-- 001 USERS TABLE
-- Rohingya Language Centre
-- ==========================================

CREATE TABLE users (

    id INT AUTO_INCREMENT PRIMARY KEY,

    full_name VARCHAR(150) NOT NULL,

    email VARCHAR(150) UNIQUE NOT NULL,

    password_hash VARCHAR(255) NOT NULL,

    role ENUM(
        'owner',
        'super_admin',
        'dictionary_manager',
        'dictionary_editor',
        'translator',
        'reviewer',
        'audio_editor',
        'image_editor',
        'viewer'
    ) DEFAULT 'viewer',

    status ENUM(
        'active',
        'inactive',
        'blocked'
    ) DEFAULT 'active',

    last_login DATETIME NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP

);

-- ---- 002_create_categories.sql ----

CREATE TABLE categories (
    id INT AUTO_INCREMENT PRIMARY KEY,

    name VARCHAR(100) NOT NULL UNIQUE,

    description TEXT,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP
);

-- ---- 003_create_dictionary_words.sql ----

-- ==========================================
-- 003 DICTIONARY WORDS TABLE
-- Rohingya Language Centre
-- Dictionary V1
-- ==========================================

CREATE TABLE dictionary_words (

    id INT AUTO_INCREMENT PRIMARY KEY,

    english_word VARCHAR(255) NOT NULL,

    rohingya_hanifi_word VARCHAR(255) NULL,

    rohingya_latin_word VARCHAR(255) NULL,

    slug VARCHAR(255) NOT NULL UNIQUE,

    ipa_uk VARCHAR(255) NULL,

    ipa_us VARCHAR(255) NULL,

    category_id INT NULL,

    created_by INT NULL,

    status ENUM(
        'draft',
        'pending_review',
        'published',
        'archived'
    ) DEFAULT 'draft',

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_dictionary_category
        FOREIGN KEY (category_id)
        REFERENCES categories(id)
        ON DELETE SET NULL
        ON UPDATE CASCADE,

    CONSTRAINT fk_dictionary_creator
        FOREIGN KEY (created_by)
        REFERENCES users(id)
        ON DELETE SET NULL
        ON UPDATE CASCADE

,

    INDEX idx_dictionary_english (english_word),
    INDEX idx_dictionary_hanifi (rohingya_hanifi_word),
    INDEX idx_dictionary_latin (rohingya_latin_word)
);

-- ---- 009_create_dictionary_meanings.sql ----

-- ==========================================
-- 009 DICTIONARY MEANINGS TABLE
-- ==========================================

CREATE TABLE dictionary_meanings (

    id INT AUTO_INCREMENT PRIMARY KEY,

    word_id INT NOT NULL,

    meaning_order INT DEFAULT 1,

    part_of_speech ENUM(
        'noun',
        'verb',
        'adjective',
        'adverb',
        'pronoun',
        'preposition',
        'conjunction',
        'interjection',
        'phrase',
        'idiom',
        'abbreviation',
        'other'
    ) NOT NULL,

    english_definition TEXT NOT NULL,

    hanifi_meaning TEXT NOT NULL,

    latin_meaning VARCHAR(255) NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_dictionary_meanings_word
    FOREIGN KEY (word_id)
    REFERENCES dictionary_words(id)
    ON DELETE CASCADE
);

-- ---- 004_create_dictionary_details.sql ----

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

-- ---- 005_create_media.sql ----

-- ==========================================
-- 005 DICTIONARY MEDIA
-- Rohingya Language Centre
-- Dictionary V1
-- ==========================================

-- ==========================================
-- IMAGES
-- Each image belongs to a dictionary word.
-- ==========================================

CREATE TABLE images (

    id INT AUTO_INCREMENT PRIMARY KEY,

    word_id INT NOT NULL,

    image_path VARCHAR(500) NOT NULL,

    file_name VARCHAR(255) NULL,
    mime_type VARCHAR(100) NULL,
    file_data LONGTEXT NULL,
    caption VARCHAR(500) NULL,
    credit VARCHAR(500) NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_image_word
        FOREIGN KEY (word_id)
        REFERENCES dictionary_words(id)
        ON DELETE CASCADE
        ON UPDATE CASCADE

);


-- ==========================================
-- AUDIO
-- Audio can be English or Rohingya Hanifi.
-- ==========================================

CREATE TABLE audio (

    id INT AUTO_INCREMENT PRIMARY KEY,

    word_id INT NOT NULL,
    meaning_id INT NULL,
    audio_type VARCHAR(30) NOT NULL DEFAULT 'word',

    language ENUM(
        'english',
        'english_uk',
        'english_us',
        'rohingya_hanifi'
    ) NOT NULL,

    audio_path VARCHAR(500) NOT NULL,

    file_name VARCHAR(255) NULL,
    mime_type VARCHAR(100) NULL,
    file_data LONGTEXT NULL,
    speaker VARCHAR(255) NULL,
    consent TINYINT(1) NOT NULL DEFAULT 0,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_audio_word
        FOREIGN KEY (word_id)
        REFERENCES dictionary_words(id)
        ON DELETE CASCADE
        ON UPDATE CASCADE

);

-- ---- 006_create_corpus.sql ----

-- RLC Migration 006
-- Corpus System Tables


CREATE TABLE corpus_documents (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    source VARCHAR(255),
    document_type VARCHAR(100),
    language VARCHAR(50) NOT NULL,
    file_path VARCHAR(500),
    uploaded_by INT,
    status VARCHAR(50) DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP 
        ON UPDATE CURRENT_TIMESTAMP,

    FOREIGN KEY (uploaded_by)
    REFERENCES users(id)
    ON DELETE SET NULL
);


CREATE TABLE corpus_texts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    document_id INT NOT NULL,
    english_text TEXT,
    hanifi_text TEXT NOT NULL,
    page_number INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (document_id)
    REFERENCES corpus_documents(id)
    ON DELETE CASCADE
);

-- ---- 007_create_reports.sql ----

-- RLC Migration 007
-- Reports System Table


CREATE TABLE reports (
    id INT AUTO_INCREMENT PRIMARY KEY,

    user_id INT,
    word_id INT,

    report_type VARCHAR(100) NOT NULL,

    description TEXT NOT NULL,

    status VARCHAR(50) DEFAULT 'pending',

    reviewed_by INT,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,


    FOREIGN KEY (user_id)
    REFERENCES users(id)
    ON DELETE SET NULL,


    FOREIGN KEY (word_id)
    REFERENCES dictionary_words(id)
    ON DELETE CASCADE,


    FOREIGN KEY (reviewed_by)
    REFERENCES users(id)
    ON DELETE SET NULL
);

-- ---- 008_create_settings.sql ----

-- RLC Migration 008
-- System Settings Table


CREATE TABLE settings (
    id INT AUTO_INCREMENT PRIMARY KEY,

    setting_key VARCHAR(100) NOT NULL UNIQUE,

    setting_value TEXT,

    description TEXT,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP
);


-- ==========================================
-- DICTIONARY HISTORY / AUDIT TRAIL
-- ==========================================

CREATE TABLE dictionary_history (

    id INT AUTO_INCREMENT PRIMARY KEY,

    word_id INT NOT NULL,

    user_id INT NULL,

    user_name VARCHAR(255) NULL,

    action VARCHAR(100) NOT NULL,

    details TEXT NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    INDEX idx_history_word (word_id, created_at)

);
