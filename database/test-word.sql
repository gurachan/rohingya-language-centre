-- Sample entry using the current schema
-- (dictionary_words + dictionary_meanings + examples).
-- For local testing only; review Hanifi spelling before publishing.

INSERT INTO dictionary_words
(
    english_word,
    rohingya_hanifi_word,
    slug,
    ipa_uk,
    status
)
VALUES
(
    'water',
    '𐴝𐴢𐴣𐴝',
    'water',
    '/ˈwɔːtə/',
    'published'
);

SET @word_id = LAST_INSERT_ID();

INSERT INTO dictionary_meanings
(
    word_id,
    meaning_order,
    part_of_speech,
    english_definition,
    hanifi_meaning
)
VALUES
(
    @word_id,
    1,
    'noun',
    'The clear liquid that falls as rain and fills rivers and seas.',
    '𐴝𐴢𐴣𐴝'
);

SET @meaning_id = LAST_INSERT_ID();

INSERT INTO examples
(
    meaning_id,
    english_example,
    hanifi_example
)
VALUES
(
    @meaning_id,
    'I drink water.',
    '𐴃𐴢 𐴐𐴦𐴝 𐴝𐴢𐴣𐴝'
);
