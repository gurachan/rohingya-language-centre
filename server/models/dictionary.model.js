const db = require("../config/database");
const { ensureAudioColumns } = require("./audio-columns");

async function findWord(word) {
    await ensureAudioColumns();

    const query = `
        SELECT
            dw.id AS word_id,
            dw.english_word,
            dw.rohingya_hanifi_word,
            dw.rohingya_latin_word,
            dw.ipa_uk,
            dw.ipa_us,

            dm.id AS meaning_id,
            dm.meaning_order,
            dm.part_of_speech,
            dm.english_definition,
            dm.hanifi_meaning,
            COALESCE(NULLIF(dm.latin_meaning, ''), dw.rohingya_latin_word) AS latin_meaning,

            e.id AS example_id,
            e.english_example,
            e.hanifi_example,
            (SELECT audio_path FROM audio WHERE word_id = dw.id AND meaning_id = dm.id AND audio_type='definition' AND language='english_uk' ORDER BY id DESC LIMIT 1) AS definition_audio_uk_path,
            (SELECT audio_path FROM audio WHERE word_id = dw.id AND meaning_id = dm.id AND audio_type='definition' AND language='english_us' ORDER BY id DESC LIMIT 1) AS definition_audio_us_path,
            (SELECT audio_path FROM audio WHERE word_id = dw.id AND meaning_id = dm.id AND audio_type='definition' AND language='rohingya_hanifi' ORDER BY id DESC LIMIT 1) AS definition_audio_rohingya_path,
            (SELECT audio_path FROM audio WHERE word_id = dw.id AND meaning_id = dm.id AND audio_type='example' AND language='english_uk' ORDER BY id DESC LIMIT 1) AS example_audio_uk_path,
            (SELECT audio_path FROM audio WHERE word_id = dw.id AND meaning_id = dm.id AND audio_type='example' AND language='english_us' ORDER BY id DESC LIMIT 1) AS example_audio_us_path,
            (SELECT audio_path FROM audio WHERE word_id = dw.id AND meaning_id = dm.id AND audio_type='example' AND language='rohingya_hanifi' ORDER BY id DESC LIMIT 1) AS example_audio_rohingya_path,
            (SELECT audio_path FROM audio WHERE word_id = dw.id AND language='rohingya_hanifi' AND audio_type='word' ORDER BY id DESC LIMIT 1) AS audio_path,
            (SELECT audio_path FROM audio WHERE word_id = dw.id AND language='english_uk' AND audio_type='word' ORDER BY id DESC LIMIT 1) AS audio_uk_path,
            (SELECT audio_path FROM audio WHERE word_id = dw.id AND language='english_us' AND audio_type='word' ORDER BY id DESC LIMIT 1) AS audio_us_path,
            (SELECT GROUP_CONCAT(synonym SEPARATOR ', ') FROM synonyms WHERE word_id = dw.id) AS synonyms,
            (SELECT GROUP_CONCAT(antonym SEPARATOR ', ') FROM antonyms WHERE word_id = dw.id) AS antonyms,
            (SELECT GROUP_CONCAT(related_word SEPARATOR ', ') FROM related_words WHERE word_id = dw.id) AS related_words,
            (SELECT GROUP_CONCAT(derived_word SEPARATOR ', ') FROM derived_words WHERE word_id = dw.id) AS derived_words,
            (SELECT GROUP_CONCAT(word_form SEPARATOR ', ') FROM word_forms WHERE word_id = dw.id) AS word_forms,
            (SELECT image_path FROM images WHERE word_id = dw.id ORDER BY id ASC LIMIT 1) AS image_path

        FROM dictionary_words dw

        LEFT JOIN dictionary_meanings dm
            ON dw.id = dm.word_id

        LEFT JOIN examples e
            ON dm.id = e.meaning_id

        WHERE (
            LOWER(dw.english_word) = LOWER(?)
            OR dw.rohingya_hanifi_word = ?
            OR dm.hanifi_meaning = ?
            OR LOWER(dm.latin_meaning) = LOWER(?)
            OR LOWER(dw.rohingya_latin_word) = LOWER(?)
        )
        AND dw.status = 'published'

        ORDER BY
            dm.meaning_order ASC,
            e.id ASC;
    `;

    const [rows] = await db.query(
        query,
        [word, word, word, word, word]
    );

    return rows;
}

async function suggestWords(q) {
    const like = q.replace(/[%_\\]/g, "") + "%";
    const [rows] = await db.query(
        `SELECT english_word, rohingya_hanifi_word, rohingya_latin_word
         FROM dictionary_words
         WHERE status='published' AND (LOWER(english_word) LIKE LOWER(?) OR LOWER(rohingya_latin_word) LIKE LOWER(?) OR rohingya_hanifi_word LIKE ?)
         ORDER BY english_word ASC LIMIT 10`,
        [like, like, like]
    );
    return rows;
}

async function wordOfTheDay() {
    await ensureAudioColumns();
    const [rows] = await db.query(
        `SELECT w.id AS word_id, w.english_word, w.rohingya_hanifi_word,
                w.rohingya_latin_word, w.ipa_uk, w.ipa_us,
                (SELECT english_definition FROM dictionary_meanings
                 WHERE word_id = w.id ORDER BY meaning_order ASC LIMIT 1) AS english_definition,
                (SELECT audio_path FROM audio
                 WHERE word_id = w.id AND language='rohingya_hanifi' AND audio_type='word' ORDER BY id DESC LIMIT 1) AS audio_path
         FROM dictionary_words w
         WHERE w.status = 'published'
         ORDER BY w.id ASC`
    );
    if (!rows.length) return null;
    const day = Math.floor(Date.now() / 86400000);
    return rows[day % rows.length];
}

async function browseWords(letter, limit = 100, offset = 0) {
    const like = `${letter}%`;
    const [rows] = await db.query(
        `SELECT w.id AS word_id, w.english_word, w.rohingya_hanifi_word,
                w.rohingya_latin_word,
                (SELECT part_of_speech FROM dictionary_meanings
                 WHERE word_id = w.id ORDER BY meaning_order ASC LIMIT 1)
                    AS part_of_speech
         FROM dictionary_words w
         WHERE w.status = 'published'
           AND (LOWER(w.english_word) LIKE LOWER(?)
                OR w.rohingya_hanifi_word LIKE ?
                OR EXISTS (SELECT 1 FROM dictionary_meanings m
                           WHERE m.word_id = w.id AND m.hanifi_meaning LIKE ?))
         ORDER BY w.english_word ASC
         LIMIT ? OFFSET ?`,
        [like, like, like, limit, offset]
    );
    const [countRows] = await db.query(
        `SELECT COUNT(*) AS total FROM dictionary_words w
         WHERE w.status = 'published'
           AND (LOWER(w.english_word) LIKE LOWER(?)
                OR w.rohingya_hanifi_word LIKE ?
                OR EXISTS (SELECT 1 FROM dictionary_meanings m
                           WHERE m.word_id = w.id AND m.hanifi_meaning LIKE ?))`,
        [like, like, like]
    );
    return { rows, total: Number(countRows[0].total) || 0 };
}

async function similarWords(q) {
    const clean = String(q || "").trim().replace(/[%_\\]/g, "");
    if (clean.length < 2) return [];
    const contains = `%${clean}%`;
    const prefix = `${clean.slice(0, Math.min(3, clean.length))}%`;
    const [rows] = await db.query(
        `SELECT english_word, rohingya_hanifi_word, rohingya_latin_word
         FROM dictionary_words
         WHERE status = 'published'
           AND (LOWER(english_word) LIKE LOWER(?)
                OR LOWER(rohingya_latin_word) LIKE LOWER(?)
                OR LOWER(english_word) LIKE LOWER(?))
         ORDER BY
           CASE WHEN LOWER(english_word) LIKE LOWER(?) THEN 0 ELSE 1 END,
           english_word ASC
         LIMIT 8`,
        [contains, contains, prefix, prefix]
    );
    return rows;
}

module.exports = {
    findWord,
    suggestWords,
    wordOfTheDay,
    browseWords,
    similarWords
};