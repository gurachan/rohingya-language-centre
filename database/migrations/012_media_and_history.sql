-- 012: media file storage columns + dictionary history.
-- The app also adds these on demand, so existing free-tier
-- databases do not need this run manually.

ALTER TABLE images ADD COLUMN file_name VARCHAR(255) NULL;
ALTER TABLE images ADD COLUMN mime_type VARCHAR(100) NULL;
ALTER TABLE images ADD COLUMN file_data LONGTEXT NULL;
ALTER TABLE images ADD COLUMN caption VARCHAR(500) NULL;
ALTER TABLE images ADD COLUMN credit VARCHAR(500) NULL;

ALTER TABLE audio ADD COLUMN file_name VARCHAR(255) NULL;
ALTER TABLE audio ADD COLUMN mime_type VARCHAR(100) NULL;
ALTER TABLE audio ADD COLUMN file_data LONGTEXT NULL;
ALTER TABLE audio ADD COLUMN speaker VARCHAR(255) NULL;
ALTER TABLE audio ADD COLUMN consent TINYINT(1) NOT NULL DEFAULT 0;

CREATE TABLE IF NOT EXISTS dictionary_history (
    id INT AUTO_INCREMENT PRIMARY KEY,
    word_id INT NOT NULL,
    user_id INT NULL,
    user_name VARCHAR(255) NULL,
    action VARCHAR(100) NOT NULL,
    details TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_history_word (word_id, created_at)
);
