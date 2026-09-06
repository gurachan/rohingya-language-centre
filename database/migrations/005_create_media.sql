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

    language ENUM(
        'english',
        'rohingya_hanifi'
    ) NOT NULL,

    audio_path VARCHAR(500) NOT NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_audio_word
        FOREIGN KEY (word_id)
        REFERENCES dictionary_words(id)
        ON DELETE CASCADE
        ON UPDATE CASCADE

);