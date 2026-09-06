-- ==========================================
-- 003 DICTIONARY WORDS TABLE
-- Rohingya Language Centre
-- Dictionary V1
-- ==========================================

CREATE TABLE dictionary_words (

    id INT AUTO_INCREMENT PRIMARY KEY,

    english_word VARCHAR(255) NOT NULL,

    rohingya_hanifi_word VARCHAR(255) NULL,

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

);