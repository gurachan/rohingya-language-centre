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

                hanifiMeaning:
                    row.hanifi_meaning || "-"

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
                row.hanifi_example || "-"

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

                <p>
                    <strong>
                        Rohingya Hanifi Meaning:
                    </strong>
                    <br>
                    ${escapeHTML(
                        meaning.hanifiMeaning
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

    result.innerHTML = `

        <div class="dictionary-card">

            <h2>
                ${englishWord}
            </h2>

            <p>
                <strong>
                    Rohingya Hanifi:
                </strong>
                ${hanifiWord}
            </p>

            <hr>

            <h3>
                Pronunciation
            </h3>

            <p>
                <strong>UK IPA:</strong>
                ${ipaUK}
            </p>

            <p>
                <strong>US IPA:</strong>
                ${ipaUS}
            </p>

            <hr>

            <h3>
                Meanings
            </h3>

            ${meaningsHTML}

            <hr>

            <h3>
                Examples
            </h3>

            ${examplesHTML}

        </div>

    `;

}


// ===========================================
// Search Dictionary
// ===========================================

async function searchWord() {

    const inputElement =
        document.getElementById("searchInput");


    if (!inputElement) {
        return;
    }


    const input =
        inputElement.value.trim();


    if (!input) {

        displayMessage(
            "<p>Please enter a word.</p>"
        );

        return;

    }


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

            displayMessage(`

                <h3>
                    No matching word found.
                </h3>

                <p>
                    This word may not have been
                    published in the dictionary yet.
                </p>

            `);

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


        const rows =
            await response.json();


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
                searchWord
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