-- Approved English pronunciation voices:
-- english_uk = Kokoro AI Emma, english_us = Kokoro AI Heart.
-- Rohingya remains human native-speaker audio.
ALTER TABLE audio
    MODIFY language ENUM(
        'english',
        'english_uk',
        'english_us',
        'rohingya_hanifi'
    ) NOT NULL;
