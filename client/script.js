// Site settings from Admin > Settings: announcement banner, site name, contact email.
document.addEventListener("DOMContentLoaded", async () => {
    try {
        const res = await fetch("/api/v1/dictionary/site-settings");
        const data = await res.json();
        const s = data.settings || {};
        if (s.announcement) {
            const banner = document.createElement("div");
            banner.className = "announcement-banner";
            banner.setAttribute("role", "status");
            banner.textContent = s.announcement;
            banner.style.cssText = "background:#7a5b00;color:#fff;text-align:center;padding:10px 16px;font-weight:600";
            document.body.prepend(banner);
        }
        if (s.site_name) document.querySelectorAll("[data-site-name]").forEach(el => el.textContent = s.site_name);
        if (s.contact_email) document.querySelectorAll("[data-contact-email]").forEach(el => {
            el.textContent = s.contact_email;
            if (el.tagName === "A") el.href = "mailto:" + s.contact_email;
        });
    } catch (e) { /* site works without settings */ }
});

// ===========================================
// Rohingya Language Centre
// Public Dictionary Engine v3.1
// ===========================================


// ===========================================
// Global Variables
// ===========================================

let currentLanguage = "english";


// ===========================================
// Display Message
// ===========================================

function displayMessage(message) {

    const result = document.getElementById("result");

    if (!result) {
        return;
    }

    result.innerHTML = message;
}


// ===========================================
// Escape HTML
// ===========================================

function escapeHTML(value) {

    if (value === null || value === undefined) {
        return "";
    }

    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");

}


// ===========================================
// Display Dictionary Word
// ===========================================

let dictionaryAudio = null;
function audioButton(path, label, title) {
    if (!path) return "";
    return `<button type="button" class="audio-btn" data-audio-src="${escapeHTML(path)}" data-audio-label="${escapeHTML(label)}" aria-label="Play ${escapeHTML(title)}" title="${escapeHTML(title)}">▶ ${escapeHTML(label)}</button>`;
}
function audioButtonOrMissing(path, label, title) {
    return path ? audioButton(path, label, title)
        : `<button type="button" class="audio-btn" disabled title="${escapeHTML(title)} not added yet">${escapeHTML(label)} — not added yet</button>`;
}
function bindAudioButtons(root) {
    root.querySelectorAll("[data-audio-src]").forEach((button) => {
        button.addEventListener("click", async () => {
            const status = document.getElementById("audioStatus");
            try {
                if (dictionaryAudio) { dictionaryAudio.pause(); dictionaryAudio.currentTime = 0; }
                dictionaryAudio = new Audio(button.dataset.audioSrc);
                dictionaryAudio.preload = "auto";
                if (status) status.textContent = `Playing ${button.dataset.audioLabel}…`;
                await dictionaryAudio.play();
                dictionaryAudio.addEventListener("ended", () => { if (status) status.textContent = ""; }, { once: true });
            } catch (error) {
                if (status) status.textContent = "Audio could not play. Please check your sound/volume and tap again.";
            }
        });
    });
}

function displayWord(rows) {

    const result = document.getElementById("result");

    if (
        !result ||
        !Array.isArray(rows) ||
        rows.length === 0
    ) {
        return;
    }


    const firstRow = rows[0];


    const englishWord =
        escapeHTML(firstRow.english_word || "-");

    const hanifiWord =
        escapeHTML(
            firstRow.rohingya_hanifi_word || "-"
        );

    const ipaUK =
        escapeHTML(firstRow.ipa_uk || "-");

    const ipaUS =
        escapeHTML(firstRow.ipa_us || "-");


    // ===========================================
    // Collect Meanings
    // ===========================================

    const meanings = [];


    rows.forEach(row => {

        if (!row.meaning_id) {
            return;
        }


        const alreadyExists =
            meanings.some(
                meaning =>
                    meaning.id === row.meaning_id
            );


        if (!alreadyExists) {

            meanings.push({

                id: row.meaning_id,

                order: row.meaning_order,

                partOfSpeech:
                    row.part_of_speech || "-",

                englishDefinition:
                    row.english_definition || "-",

                hanifiMeaning: row.hanifi_meaning || "",
                latinMeaning: row.latin_meaning || "",
                definitionAudioUk: row.definition_audio_uk_path || "",
                definitionAudioUs: row.definition_audio_us_path || "",
                definitionAudioRohingya: row.definition_audio_rohingya_path || "",
                exampleAudioUk: row.example_audio_uk_path || "",
                exampleAudioUs: row.example_audio_us_path || "",
                exampleAudioRohingya: row.example_audio_rohingya_path || ""

            });

        }

    });


    // ===========================================
    // Collect Examples
    // ===========================================

    const examples = [];


    rows.forEach(row => {

        if (!row.example_id) {
            return;
        }


        examples.push({

            english:
                row.english_example || "-",

            hanifi:
                row.hanifi_example || "-",
            meaningId: row.meaning_id

        });

    });


    // ===========================================
    // Meanings HTML
    // ===========================================

    const meaningsHTML = meanings.length

        ? meanings.map(meaning => `

            <div class="meaning-box">

                <p>
                    <strong>Part of Speech:</strong>
                    ${escapeHTML(
                        meaning.partOfSpeech
                    )}
                </p>

                <p>
                    <strong>
                        English Definition:
                    </strong>
                    <br>
                    ${escapeHTML(
                        meaning.englishDefinition
                    )}
                </p>


            </div>

        `).join("")

        : `

            <p>
                No meanings available yet.
            </p>

        `;


    // ===========================================
    // Examples HTML
    // ===========================================

    const examplesHTML = examples.length

        ? examples.map(example => `

            <div class="example-box">

                <p>
                    <strong>English:</strong>
                    <br>
                    ${escapeHTML(
                        example.english
                    )}
                </p>

                <p>
                    <strong>
                        Hanifi Rohingya:
                    </strong>
                    <br>
                    ${escapeHTML(
                        example.hanifi
                    )}
                </p>

            </div>

        `).join("")

        : `

            <p>
                No examples yet.
            </p>

        `;


    // ===========================================
    // Public Dictionary Result
    // ===========================================

    const latinWord = escapeHTML(firstRow.rohingya_latin_word || "");
    const audioPath = firstRow.audio_path || "";
    const audioUkPath = firstRow.audio_uk_path || "";
    const audioUsPath = firstRow.audio_us_path || "";
    const synonyms = escapeHTML(firstRow.synonyms || "");
    const antonyms = escapeHTML(firstRow.antonyms || "");
    const relatedWords = escapeHTML(firstRow.related_words || "");
    const derivedWords = escapeHTML(firstRow.derived_words || "");
    const wordForms = escapeHTML(firstRow.word_forms || "");
    const imagePath = firstRow.image_path || "";
    const pos = meanings.length ? escapeHTML(meanings[0].partOfSpeech) : "";

    const uniqueMeanings = [];
    meanings.forEach(m => {
        const key = [m.partOfSpeech,m.englishDefinition,m.hanifiMeaning,m.latinMeaning].join("|");
        const existing = uniqueMeanings.find(x => x.key === key);
        if (!existing) uniqueMeanings.push({...m,key});
        else { ["definitionAudioUk","definitionAudioUs","definitionAudioRohingya","exampleAudioUk","exampleAudioUs","exampleAudioRohingya"].forEach(k=>{ if(!existing[k]) existing[k]=m[k]; }); }
    });
    const uniqueExamples = [];
    examples.forEach(e => { const key=e.english+"|"+e.hanifi; if(!uniqueExamples.some(x=>x.key===key)) uniqueExamples.push({...e,key}); });
    result.innerHTML = `
        <article class="dictionary-entry">
            <div class="entry-head">
                <h2 class="headword">${englishWord}</h2>
                <span class="pos">${pos}</span>
                <button class="save-word-btn" onclick="saveWordToAccount(${Number(firstRow.word_id) || 0})">Save word</button>
                <button class="copy-link-btn" onclick="copyEntryLink()">Copy link</button>
            </div>
            <p class="pron">
                UK ${ipaUK}
                ${audioButton(audioUkPath, "Play UK", "British English — Kokoro AI Emma")}
                &nbsp; US ${ipaUS}
                ${audioButton(audioUsPath, "Play US", "American English — Kokoro AI Heart")}
            </p>
            <p id="audioStatus" class="audio-status" role="status"></p>
            <ol class="senses">
            ${uniqueMeanings.map(m => `<li>
                <p class="definition">${escapeHTML(m.englishDefinition)} ${audioButton(m.definitionAudioUk, "Play UK", "Definition — British English AI Emma")} ${audioButton(m.definitionAudioUs, "Play US", "Definition — American English AI Heart")} ${audioButton(m.definitionAudioRohingya, "Play Rohingya", "Definition — Rohingya human voice")}</p>
                <p class="rohingya-meaning"><strong>Rohingya meaning:</strong> <span dir="rtl" lang="rhg" class="hanifi-big">${escapeHTML(m.hanifiMeaning)}</span> <span class="latin-word">${escapeHTML(m.latinMeaning)}</span> ${audioButton(audioPath, "Play Rohingya", "Rohingya — human native speaker")}</p>
            </li>`).join("")}
            </ol>
            ${uniqueExamples.length ? `<h3>Examples</h3>` + uniqueExamples.map(e => { const m = uniqueMeanings.find(x => x.id === e.meaningId) || uniqueMeanings[0] || {}; return `<div class="example"><p><strong>English:</strong> “${escapeHTML(e.english)}” ${audioButton(m.exampleAudioUk, "Play UK", "Example — British English AI Emma")} ${audioButton(m.exampleAudioUs, "Play US", "Example — American English AI Heart")}</p><p><strong>Rohingya:</strong> <span dir="rtl" lang="rhg">${escapeHTML(e.hanifi)}</span> ${audioButton(m.exampleAudioRohingya, "Play Rohingya", "Example — Rohingya human voice")}</p></div>`; }).join("") : ""}
            ${imagePath ? `<img class="entry-image" src="${escapeHTML(imagePath)}" alt="${englishWord}">` : ""}
            ${synonyms ? `<p class="synonyms"><strong>Synonyms:</strong> ${synonyms}</p>` : ""}
            ${antonyms ? `<p class="synonyms"><strong>Antonyms:</strong> ${antonyms}</p>` : ""}
            ${relatedWords ? `<p class="synonyms"><strong>Related words:</strong> ${relatedWords}</p>` : ""}
            ${derivedWords ? `<p class="synonyms"><strong>Derived words:</strong> ${derivedWords}</p>` : ""}
            ${wordForms ? `<p class="synonyms"><strong>Word forms:</strong> ${wordForms}</p>` : ""}
        </article>
    `;
    bindAudioButtons(result);

}


// ===========================================
// Search Dictionary
// ===========================================

async function searchWord(term) {

    const inputElement =
        document.getElementById("searchInput");


    if (!inputElement) {
        return;
    }


    const input =
        String(term || inputElement.value).trim();

    inputElement.value = input;


    if (!input) {

        displayMessage(
            "<p>Please enter a word.</p>"
        );

        return;

    }


    try {
        const url = new URL(window.location.href);
        url.searchParams.set("q", input);
        window.history.replaceState({}, "", url);
    } catch (e) {}

    try {
        const history = JSON.parse(localStorage.getItem("rlc_search_history") || "[]");
        const updated = [input, ...history.filter((h) => h.toLowerCase() !== input.toLowerCase())].slice(0, 30);
        localStorage.setItem("rlc_search_history", JSON.stringify(updated));
    } catch (e) {}

    displayMessage(
        "<p>Searching the dictionary...</p>"
    );


    try {

        const response = await fetch(
            `/api/v1/dictionary/${encodeURIComponent(input)}`
        );


        // ===========================================
        // Word Not Found
        // ===========================================

        if (response.status === 404) {

            const notFound = await response.json().catch(() => ({}));
            const suggestions = Array.isArray(notFound.suggestions)
                ? notFound.suggestions
                : [];
            const suggestionButtons = suggestions.map(item =>
                `<button type="button" data-suggestion="${escapeHTML(item.english_word)}">${escapeHTML(item.english_word)}</button>`
            ).join("");

            displayMessage(`

                <h3>
                    No matching word found.
                </h3>

                <p>
                    This word may not have been
                    published in the dictionary yet.
                </p>

                ${suggestions.length ? `
                    <div class="did-you-mean">
                        <p><strong>Did you mean:</strong></p>
                        ${suggestionButtons}
                    </div>` : ""}

            `);

            document.querySelectorAll("[data-suggestion]").forEach(button => {
                button.addEventListener("click", () => {
                    searchWord(button.dataset.suggestion);
                });
            });

            return;

        }


        // ===========================================
        // Other API Error
        // ===========================================

        if (!response.ok) {

            throw new Error(
                `Dictionary API returned status ${response.status}`
            );

        }


        const payload =
            await response.json();

        const rows =
            Array.isArray(payload)
                ? payload
                : (payload.data || []);


        if (
            !Array.isArray(rows) ||
            rows.length === 0
        ) {

            displayMessage(`

                <h3>
                    No matching word found.
                </h3>

            `);

            return;

        }


        // ===========================================
        // Display Published Entry
        // ===========================================

        displayWord(rows);


    } catch (error) {

        console.error(
            "Dictionary search error:",
            error
        );


        displayMessage(`

            <p>
                Unable to search the dictionary
                right now.
                Please try again later.
            </p>

        `);

    }

}


// ===========================================
// Start Public Dictionary
// ===========================================

document.addEventListener(
    "DOMContentLoaded",
    () => {


        // ===========================================
        // Search Button
        // ===========================================

        const searchButton =
            document.querySelector(
                ".search-box button"
            );


        if (searchButton) {

            searchButton.addEventListener(
                "click",
                () => searchWord()
            );

        }


        // ===========================================
        // Enter Key Search
        // ===========================================

        const searchInput =
            document.getElementById(
                "searchInput"
            );


        if (searchInput) {

            searchInput.addEventListener(
                "keydown",
                event => {

                    if (event.key === "Enter") {

                        searchWord();

                    }

                }
            );

        }


        // ===========================================
        // Language Toggle
        // ===========================================

        const languageButton =
            document.getElementById(
                "languageToggle"
            );


        if (languageButton) {

            languageButton.addEventListener(
                "click",
                () => {

                    if (
                        currentLanguage ===
                        "english"
                    ) {

                        currentLanguage =
                            "rohingya";

                        languageButton.innerHTML =
                            "🌐 Rohingya";

                    } else {

                        currentLanguage =
                            "english";

                        languageButton.innerHTML =
                            "🌐 English";

                    }

                }
            );

        }

    }
);


// ===========================================
// Make Search Function Available to HTML
// ===========================================

window.searchWord = searchWord;
// Autocomplete suggestions
document.addEventListener("DOMContentLoaded", () => {
    const input = document.getElementById("searchInput");
    if (!input) return;
    const box = document.createElement("div");
    box.className = "suggestions"; box.style.display = "none";
    input.parentNode.style.position = "relative";
    input.parentNode.appendChild(box);
    let timer;
    input.addEventListener("input", () => {
        clearTimeout(timer);
        const q = input.value.trim();
        if (!q) { box.style.display = "none"; return; }
        timer = setTimeout(async () => {
            try {
                const r = await fetch(`/api/v1/dictionary/suggest?q=${encodeURIComponent(q)}`);
                const j = await r.json();
                const items = j.data || [];
                if (!items.length) { box.style.display = "none"; return; }
                box.innerHTML = items.map(i =>
                    `<div class="suggestion" data-w="${escapeHTML(i.english_word)}"><strong>${escapeHTML(i.english_word)}</strong> <span dir="rtl" lang="rhg">${escapeHTML(i.rohingya_hanifi_word || "")}</span> <em>${escapeHTML(i.rohingya_latin_word || "")}</em></div>`).join("");
                box.style.display = "block";
                box.querySelectorAll(".suggestion").forEach(el =>
                    el.addEventListener("click", () => {
                        input.value = el.dataset.w;
                        box.style.display = "none";
                        searchWord();
                    }));
            } catch (e) { box.style.display = "none"; }
        }, 200);
    });
    document.addEventListener("click", e => {
        if (!box.contains(e.target) && e.target !== input) box.style.display = "none";
    });
});


async function saveWordToAccount(wordId) {
    const token = localStorage.getItem("rlc_public_token");
    if (!token) {
        alert("Create a free learner account to save words for regular learning.");
        window.location.href = "account.html";
        return;
    }
    try {
        const res = await fetch("/api/v1/account/saved-words", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + token
            },
            body: JSON.stringify({ word_id: wordId })
        });
        const data = await res.json().catch(() => ({}));
        alert(data.message || (res.ok ? "Word saved." : "Could not save word."));
    } catch (e) {
        alert("Could not save word. Please try again.");
    }
}


async function copyEntryLink() {
    try {
        await navigator.clipboard.writeText(window.location.href);
        alert("Link copied.");
    } catch (e) {
        alert(window.location.href);
    }
}
window.copyEntryLink = copyEntryLink;

async function browseLetter(letter, button) {
    const results = document.getElementById("browseResults");
    if (!results) return;
    document.querySelectorAll("#browseLetters button").forEach(item => {
        item.classList.toggle("active", item === button);
    });
    results.innerHTML = "<p class=\"browse-empty\">Loading published words...</p>";
    try {
        const response = await fetch(
            `/api/v1/dictionary/browse/${encodeURIComponent(letter)}?limit=100`
        );
        const payload = await response.json().catch(() => ({}));
        if (!response.ok || !payload.success) {
            throw new Error(payload.message || "Browse failed.");
        }
        const words = Array.isArray(payload.data) ? payload.data : [];
        if (!words.length) {
            results.innerHTML =
                `<p class="browse-empty">No published words under ${escapeHTML(letter.toUpperCase())} yet.</p>`;
            return;
        }
        results.innerHTML = words.map(word => `
            <button type="button" class="browse-word" data-browse-word="${escapeHTML(word.english_word)}">
                <strong>${escapeHTML(word.english_word)}</strong>
                ${word.part_of_speech ? `<span class="browse-pos">${escapeHTML(word.part_of_speech)}</span><br>` : ""}
                ${word.rohingya_hanifi_word ? `<span dir="rtl" lang="rhg">${escapeHTML(word.rohingya_hanifi_word)}</span> ` : ""}
                ${word.rohingya_latin_word ? `<em>${escapeHTML(word.rohingya_latin_word)}</em>` : ""}
            </button>`).join("");
        results.querySelectorAll("[data-browse-word]").forEach(item => {
            item.addEventListener("click", () => {
                searchWord(item.dataset.browseWord);
                document.getElementById("result")?.scrollIntoView({ behavior: "smooth" });
            });
        });
    } catch (error) {
        console.error("Dictionary browse error:", error);
        results.innerHTML =
            "<p class=\"browse-empty\">Unable to load published words right now.</p>";
    }
}

document.addEventListener("DOMContentLoaded", () => {
    const letters = document.getElementById("browseLetters");
    if (letters) {
        const renderBrowse = (mode) => {
            const title = document.getElementById("browseTitle");
            if (title) title.textContent = mode === "rohingya" ? "Browse published words 𐴀–𐴛" : "Browse published words A–Z";
            document.getElementById("browseEnglish")?.classList.toggle("active", mode === "english");
            document.getElementById("browseRohingya")?.classList.toggle("active", mode === "rohingya");
            letters.dir = mode === "rohingya" ? "rtl" : "ltr";
            const chars = mode === "rohingya"
                ? Array.from({length: 28}, (_, i) => String.fromCodePoint(0x10D00 + i))
                : "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
            letters.innerHTML = chars.map(letter =>
                `<button type="button" data-letter="${escapeHTML(letter.toLowerCase())}" ${mode === "rohingya" ? 'lang="rhg"' : ""}>${escapeHTML(letter)}</button>`
            ).join("");
            letters.querySelectorAll("[data-letter]").forEach(button => {
                button.addEventListener("click", () => browseLetter(button.dataset.letter, button));
            });
            document.getElementById("browseResults").innerHTML = "";
        };
        document.getElementById("browseEnglish")?.addEventListener("click", () => renderBrowse("english"));
        document.getElementById("browseRohingya")?.addEventListener("click", () => renderBrowse("rohingya"));
        renderBrowse("english");
    }

    const query = new URLSearchParams(window.location.search).get("q");
    if (query && document.getElementById("searchInput")) {
        searchWord(query);
    }
});
