// ============================================================
// Rohingya Language Centre
// RLCMS Admin JavaScript
// Authentication + Dashboard + Dictionary Admin + Navigation
// ============================================================

"use strict";

// ============================================================
// API
// ============================================================

const AUTH_API = "/api/v1/auth";
const DICTIONARY_API = "/api/v1/admin/dictionary";

const TOKEN_KEY = "rlcms_token";
const USER_KEY = "rlcms_user";

// ============================================================
// GLOBAL STATE
// ============================================================

let currentWordId = null;

// ============================================================
// DOM READY
// ============================================================

document.addEventListener("DOMContentLoaded", () => {

    initializeAdminNavigation();

    initializeLoginPage();

    initializeDashboardPage();

    initializeDictionaryPage();

});

// ============================================================
// ADMIN NAVIGATION
// ============================================================

function initializeAdminNavigation() {

    const sidebar =
        document.querySelector(".sidebar");

    if (!sidebar) {
        return;
    }

    const navigationMap = {
        "Dashboard": "dashboard.html",
        "Dictionary": "dictionary.html",
        "Users": "users.html",
        "Public Users": "users.html",
        "Settings": "settings.html",
        "History": "history.html",
        "Security": "security.html",
        "Developers / Staff": "developers.html",
        "Activity / Audit": "activity.html"
    };

    const items =
        sidebar.querySelectorAll("li");

    items.forEach((item) => {

        const label =
            item.textContent
                .trim()
                .replace(/\s+/g, " ");

        const destination =
            navigationMap[label];

        if (!destination) {
            return;
        }

        const link =
            item.querySelector("a");

        if (link) {

            link.addEventListener(
                "click",
                (event) => {

                    event.preventDefault();

                    window.location.href =
                        destination;

                }
            );

        } else {

            item.style.cursor =
                "pointer";

            item.setAttribute(
                "role",
                "link"
            );

            item.addEventListener(
                "click",
                () => {

                    window.location.href =
                        destination;

                }
            );

        }

    });

    initializeLogoutButton();

}

// ============================================================
// LOGOUT
// ============================================================

function initializeLogoutButton() {

    const logoutButton =
        document.getElementById(
            "logoutButton"
        );

    if (!logoutButton) {
        return;
    }

    logoutButton.addEventListener(
        "click",
        (event) => {

            event.preventDefault();

            clearAuthentication();

            window.location.href =
                "login.html";

        }
    );

}

// ============================================================
// AUTHENTICATION STORAGE
// ============================================================

function getToken() {

    return localStorage.getItem(
        TOKEN_KEY
    );

}

// ============================================================

function getStoredUser() {

    const user =
        localStorage.getItem(
            USER_KEY
        );

    if (!user) {
        return null;
    }

    try {

        return JSON.parse(user);

    } catch (error) {

        console.error(
            "Unable to read stored user:",
            error
        );

        return null;

    }

}

// ============================================================

function saveAuthentication(
    token,
    user
) {

    localStorage.setItem(
        TOKEN_KEY,
        token
    );

    localStorage.setItem(
        USER_KEY,
        JSON.stringify(user)
    );

}

// ============================================================

function clearAuthentication() {

    localStorage.removeItem(
        TOKEN_KEY
    );

    localStorage.removeItem(
        USER_KEY
    );

}

// ============================================================
// AUTHENTICATED API REQUEST
// ============================================================

async function apiRequest(
    url,
    options = {}
) {

    const token =
        getToken();

    const headers = {
        ...(options.headers || {})
    };

    if (
        options.body &&
        !headers["Content-Type"]
    ) {

        headers["Content-Type"] =
            "application/json";

    }

    if (token) {

        headers.Authorization =
            `Bearer ${token}`;

    }

    const response =
        await fetch(
            url,
            {
                ...options,
                headers
            }
        );

    let result = null;

    try {

        result =
            await response.json();

    } catch (error) {

        result = null;

    }

    if (
        response.status === 401
    ) {

        clearAuthentication();

        if (
            !window.location.pathname.endsWith(
                "/login.html"
            )
        ) {

            window.location.href =
                "login.html";

        }

    }

    return {
        response,
        result
    };

}

// ============================================================
// LOGIN PAGE
// ============================================================

function initializeLoginPage() {

    const loginForm =
        document.getElementById(
            "loginForm"
        );

    if (!loginForm) {
        return;
    }

    loginForm.addEventListener(
        "submit",
        handleLogin
    );

}

// ============================================================
// LOGIN
// ============================================================

async function handleLogin(event) {

    event.preventDefault();

    const usernameElement =
        document.getElementById(
            "username"
        );

    const passwordElement =
        document.getElementById(
            "password"
        );

    if (
        !usernameElement ||
        !passwordElement
    ) {

        alert(
            "Login form is incomplete."
        );

        return;

    }

    const email =
        usernameElement.value
            .trim()
            .toLowerCase();

    const password =
        passwordElement.value;

    if (!email || !password) {

        alert(
            "Email and password are required."
        );

        return;

    }

    try {

        const response =
            await fetch(
                `${AUTH_API}/login`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body:
                        JSON.stringify({
                            email,
                            password
                        })
                }
            );

        const result =
            await response.json();

        console.log(
            "Login response:",
            result
        );

        if (
            !response.ok ||
            !result.success
        ) {

            throw new Error(
                result.message ||
                "Login failed."
            );

        }

        if (!result.token) {

            throw new Error(
                "Login succeeded but no authentication token was returned."
            );

        }

        saveAuthentication(
            result.token,
            result.user
        );

        alert(
            "Login successful."
        );

        window.location.href =
            "dashboard.html";

    } catch (error) {

        console.error(
            "Login error:",
            error
        );

        alert(
            error.message ||
            "Unable to log in."
        );

    }

}

// ============================================================
// AUTHENTICATION CHECK
// ============================================================

function requireAuthentication() {

    const token =
        getToken();

    if (!token) {

        window.location.href =
            "login.html";

        return false;

    }

    return true;

}

// ============================================================
// DASHBOARD PAGE
// ============================================================

function initializeDashboardPage() {

    const totalWords =
        document.getElementById(
            "totalWords"
        );

    const publishedWords =
        document.getElementById(
            "publishedWords"
        );

    const draftWords =
        document.getElementById(
            "draftWords"
        );

    const pendingWords =
        document.getElementById(
            "pendingWords"
        );

    const recentWords =
        document.getElementById(
            "recentWords"
        );

    const openDictionaryButton =
        document.getElementById(
            "openDictionary"
        );

    const addDictionaryWordButton =
        document.getElementById(
            "addDictionaryWord"
        );

    const hasDashboard =
        totalWords ||
        publishedWords ||
        draftWords ||
        pendingWords ||
        recentWords ||
        openDictionaryButton ||
        addDictionaryWordButton;

    if (!hasDashboard) {
        return;
    }

    if (!requireAuthentication()) {
        return;
    }

    if (openDictionaryButton) {

        openDictionaryButton.addEventListener(
            "click",
            () => {

                window.location.href =
                    "dictionary.html";

            }
        );

    }

    if (addDictionaryWordButton) {

        addDictionaryWordButton.addEventListener(
            "click",
            () => {

                window.location.href =
                    "dictionary.html?new=1";

            }
        );

    }

    loadDashboardData();

}

// ============================================================
// LOAD DASHBOARD DATA
// ============================================================

async function loadDashboardData() {

    const recentWords =
        document.getElementById(
            "recentWords"
        );

    if (recentWords) {

        recentWords.innerHTML =
            "<p>Loading dictionary words...</p>";

    }

    try {

        const {
            response,
            result
        } =
            await apiRequest(
                `${DICTIONARY_API}/words`,
                {
                    method: "GET"
                }
            );

        console.log(
            "Dashboard dictionary response:",
            result
        );

        if (
            !response.ok ||
            !result ||
            !result.success
        ) {

            throw new Error(
                result &&
                result.message
                    ? result.message
                    : "Failed to load dashboard data."
            );

        }

        const words =
            Array.isArray(result.data)
                ? result.data
                : Array.isArray(result.words)
                    ? result.words
                    : [];

        updateDashboardStatistics(
            words
        );

        renderRecentDictionaryWords(
            words
        );

    } catch (error) {

        console.error(
            "Dashboard data error:",
            error
        );

        updateDashboardStatistics(
            []
        );

        if (recentWords) {

            recentWords.innerHTML =
                `
                    <p>
                        Unable to load dictionary words.
                    </p>
                `;

        }

    }

}

// ============================================================
// UPDATE DASHBOARD STATISTICS
// ============================================================

function updateDashboardStatistics(
    words
) {

    const totalWords =
        document.getElementById(
            "totalWords"
        );

    const publishedWords =
        document.getElementById(
            "publishedWords"
        );

    const draftWords =
        document.getElementById(
            "draftWords"
        );

    const pendingWords =
        document.getElementById(
            "pendingWords"
        );

    const safeWords =
        Array.isArray(words)
            ? words
            : [];

    const publishedCount =
        safeWords.filter(
            (word) =>
                word.status === "published"
        ).length;

    const draftCount =
        safeWords.filter(
            (word) =>
                word.status === "draft"
        ).length;

    const pendingCount =
        safeWords.filter(
            (word) =>
                word.status === "pending_review"
        ).length;

    if (totalWords) {

        totalWords.textContent =
            safeWords.length;

    }

    if (publishedWords) {

        publishedWords.textContent =
            publishedCount;

    }

    if (draftWords) {

        draftWords.textContent =
            draftCount;

    }

    if (pendingWords) {

        pendingWords.textContent =
            pendingCount;

    }

}

// ============================================================
// RECENT DICTIONARY WORDS
// ============================================================

function renderRecentDictionaryWords(
    words
) {

    const container =
        document.getElementById(
            "recentWords"
        );

    if (!container) {
        return;
    }

    const safeWords =
        Array.isArray(words)
            ? words
            : [];

    if (
        safeWords.length === 0
    ) {

        container.innerHTML =
            `
                <p>
                    No dictionary words found.
                </p>
            `;

        return;

    }

    const recent =
        safeWords
            .slice()
            .sort(
                (a, b) => {

                    const dateA =
                        new Date(
                            a.updated_at ||
                            a.created_at ||
                            0
                        ).getTime();

                    const dateB =
                        new Date(
                            b.updated_at ||
                            b.created_at ||
                            0
                        ).getTime();

                    return dateB - dateA;

                }
            )
            .slice(0, 10);

    container.innerHTML = "";

    recent.forEach(
        (word) => {

            const item =
                document.createElement(
                    "button"
                );

            item.type =
                "button";

            item.className =
                "recent-word-item";

            item.dataset.wordId =
                word.id;

            const englishWord =
                word.english_word ||
                "Unnamed word";

            const hanifiWord =
                word.rohingya_hanifi_word ||
                "";

            const status =
                word.status ||
                "draft";

            item.innerHTML =
                `
                    <div class="recent-word-name">
                        ${escapeHtml(
                            englishWord
                        )}
                    </div>

                    ${
                        hanifiWord
                            ? `
                                <div class="recent-word-hanifi">
                                    ${escapeHtml(
                                        hanifiWord
                                    )}
                                </div>
                            `
                            : ""
                    }

                    <div class="recent-word-status">
                        Status:
                        ${escapeHtml(
                            status
                        )}
                    </div>
                `;

            item.addEventListener(
                "click",
                () => {

                    openDictionaryWord(
                        word.id
                    );

                }
            );

            container.appendChild(
                item
            );

        }
    );

}

// ============================================================
// OPEN DICTIONARY WORD FROM DASHBOARD
// ============================================================

function openDictionaryWord(
    wordId
) {

    if (!wordId) {
        return;
    }

    window.location.href =
        `dictionary.html?word=${encodeURIComponent(
            wordId
        )}`;

}

// ============================================================
// DICTIONARY PAGE
// ============================================================

function initializeDictionaryPage() {

    const englishWord =
        document.getElementById(
            "englishWord"
        );

    const generalSaveButton =
        document.getElementById(
            "saveGeneral"
        );

    const meaningSaveButton =
        document.getElementById(
            "saveMeaning"
        );

    const hasDictionaryPage =
        englishWord ||
        generalSaveButton ||
        meaningSaveButton;

    if (!hasDictionaryPage) {
        return;
    }

    if (!requireAuthentication()) {
        return;
    }

    initializeTabs();

    initializeGeneralForm();

    initializeMeaningForm();

    initializeSearch();

    initializeNewWordButton();

    loadDictionaryWords();

    initializeDictionaryQuery();

}

// ============================================================
// DICTIONARY URL QUERY
// ============================================================

function initializeDictionaryQuery() {

    const params =
        new URLSearchParams(
            window.location.search
        );

    const newWord =
        params.get("new");

    const wordId =
        params.get("word");

    if (newWord === "1") {

        currentWordId =
            null;

        clearDictionaryForm();

        updateMeaningWordDisplay();

        const meaningsList =
            document.getElementById(
                "meaningsList"
            );

        if (meaningsList) {

            meaningsList.innerHTML =
                `
                    <h3>Existing Meanings</h3>
                    <p>No word selected.</p>
                `;

        }

        showTab(
            "generalTab",
            "generalContent"
        );

        return;

    }

    if (wordId) {

        const numericWordId =
            Number(wordId);

        if (
            Number.isInteger(
                numericWordId
            ) &&
            numericWordId > 0
        ) {

            loadAndSelectDictionaryWord(
                numericWordId
            );

        }

    }

}

// ============================================================
// LOAD AND SELECT DICTIONARY WORD
// ============================================================

async function loadAndSelectDictionaryWord(
    wordId
) {

    try {

        const {
            response,
            result
        } =
            await apiRequest(
                `${DICTIONARY_API}/${wordId}`,
                {
                    method: "GET"
                }
            );

        if (
            !response.ok ||
            !result ||
            !result.success
        ) {

            throw new Error(
                result &&
                result.message
                    ? result.message
                    : "Unable to load dictionary word."
            );

        }

        const word =
            result.word ||
            result.data;

        if (!word) {

            throw new Error(
                "Dictionary word was not returned."
            );

        }

        await selectDictionaryWord(
            word
        );

    } catch (error) {

        console.error(
            "Load selected dictionary word error:",
            error
        );

        alert(
            error.message ||
            "Unable to load dictionary word."
        );

    }

}

// ============================================================
// NEW WORD BUTTON
// ============================================================

function initializeNewWordButton() {

    const button =
        document.getElementById(
            "newDictionaryWord"
        );

    if (!button) {
        return;
    }

    button.addEventListener(
        "click",
        () => {

            currentWordId =
                null;

            clearDictionaryForm();

            updateMeaningWordDisplay();

            const meaningsList =
                document.getElementById(
                    "meaningsList"
                );

            if (meaningsList) {

                meaningsList.innerHTML =
                    `
                        <h3>Existing Meanings</h3>
                        <p>No word selected.</p>
                    `;

            }

            showTab(
                "generalTab",
                "generalContent"
            );

        }
    );

}

// ============================================================
// CLEAR DICTIONARY FORM
// ============================================================

function clearDictionaryForm() {

    const englishWord =
        document.getElementById(
            "englishWord"
        );

    const category =
        document.getElementById(
            "category"
        );

    const hanifiWord =
        document.getElementById("hanifiWord");

    const latinWord =
        document.getElementById("latinWord");

    const ipaUK =
        document.getElementById(
            "ipaUK"
        );

    const ipaUS =
        document.getElementById(
            "ipaUS"
        );

    const status =
        document.getElementById(
            "status"
        );

    if (englishWord) {

        englishWord.value =
            "";

    }

    if (category) {

        category.value =
            "";

    }

    if (hanifiWord) hanifiWord.value = "";
    if (latinWord) latinWord.value = "";

    if (ipaUK) {

        ipaUK.value =
            "";

    }

    if (ipaUS) {

        ipaUS.value =
            "";

    }

    if (status) {

        status.value =
            "draft";

    }

}

// ============================================================
// TAB MANAGEMENT
// ============================================================

function initializeTabs() {

    const tabs = [
        {
            button: "generalTab",
            content: "generalContent"
        },
        {
            button: "meaningsTab",
            content: "meaningsContent"
        },
        {
            button: "relationshipsTab",
            content: "relationshipsContent"
        },
        {
            button: "mediaTab",
            content: "mediaContent"
        },
        {
            button: "historyTab",
            content: "historyContent"
        }
    ];

    tabs.forEach(
        (tab) => {

            const button =
                document.getElementById(
                    tab.button
                );

            if (!button) {
                return;
            }

            button.addEventListener(
                "click",
                () => {

                    showTab(
                        tab.button,
                        tab.content
                    );

                }
            );

        }
    );

    showTab(
        "generalTab",
        "generalContent"
    );

}

// ============================================================
// SHOW TAB
// ============================================================

function showTab(
    buttonId,
    contentId
) {

    const tabButtons = [
        "generalTab",
        "meaningsTab",
        "relationshipsTab",
        "mediaTab",
        "historyTab"
    ];

    const tabContents = [
        "generalContent",
        "meaningsContent",
        "relationshipsContent",
        "mediaContent",
        "historyContent"
    ];

    tabButtons.forEach(
        (id) => {

            const button =
                document.getElementById(id);

            if (button) {

                button.classList.remove(
                    "active"
                );

            }

        }
    );

    tabContents.forEach(
        (id) => {

            const content =
                document.getElementById(id);

            if (content) {

                content.style.display =
                    "none";

            }

        }
    );

    const activeButton =
        document.getElementById(
            buttonId
        );

    if (activeButton) {

        activeButton.classList.add(
            "active"
        );

    }

    const activeContent =
        document.getElementById(
            contentId
        );

    if (activeContent) {

        activeContent.style.display =
            "block";

    }

    if (
        contentId ===
        "meaningsContent"
    ) {

        updateMeaningWordDisplay();

        if (currentWordId) {

            loadMeanings(
                currentWordId
            );

        }

    }

}

// ============================================================
// GENERAL FORM
// ============================================================

function initializeGeneralForm() {

    const saveButton =
        document.getElementById(
            "saveGeneral"
        );

    if (!saveButton) {
        return;
    }

    saveButton.addEventListener(
        "click",
        saveWord
    );

}

// ============================================================
// SAVE DICTIONARY WORD
// ============================================================

async function saveWord() {

    if (!requireAuthentication()) {
        return;
    }

    const englishWordElement =
        document.getElementById(
            "englishWord"
        );

    const categoryElement =
        document.getElementById(
            "category"
        );

    const hanifiWordElement =
        document.getElementById("hanifiWord");

    const latinWordElement =
        document.getElementById("latinWord");

    const ipaUKElement =
        document.getElementById(
            "ipaUK"
        );

    const ipaUSElement =
        document.getElementById(
            "ipaUS"
        );

    const statusElement =
        document.getElementById(
            "status"
        );

    if (!englishWordElement) {

        alert(
            "English word field is missing."
        );

        return;

    }

    const englishWord =
        englishWordElement.value
            .trim();

    const categoryId =
        categoryElement
            ? categoryElement.value
            : "";

    const hanifiWord =
        hanifiWordElement ? hanifiWordElement.value.trim() : "";

    const latinWord =
        latinWordElement ? latinWordElement.value.trim() : "";

    const ipaUK =
        ipaUKElement
            ? ipaUKElement.value.trim()
            : "";

    const ipaUS =
        ipaUSElement
            ? ipaUSElement.value.trim()
            : "";

    const status =
        statusElement
            ? statusElement.value
            : "draft";

    if (!englishWord) {

        alert(
            "Please enter the English word."
        );

        englishWordElement.focus();

        return;

    }

    if (!status) {

        alert(
            "Please select a status."
        );

        return;

    }

    const dictionaryData = {

        english_word:
            englishWord,

        rohingya_hanifi_word:
            hanifiWord || null,

        rohingya_latin_word:
            latinWord || null,

        ipa_uk:
            ipaUK || null,

        ipa_us:
            ipaUS || null,

        category_id:
            categoryId
                ? Number(categoryId)
                : null,

        status

    };

    const isEditing =
        Boolean(currentWordId);

    const url =
        isEditing
            ? `${DICTIONARY_API}/${currentWordId}`
            : `${DICTIONARY_API}/add`;

    const method =
        isEditing
            ? "PUT"
            : "POST";

    try {

        const {
            response,
            result
        } =
            await apiRequest(
                url,
                {
                    method,

                    body:
                        JSON.stringify(
                            dictionaryData
                        )
                }
            );

        console.log(
            "Dictionary save response:",
            result
        );

        if (
            !response.ok ||
            !result ||
            !result.success
        ) {

            throw new Error(
                result &&
                result.message
                    ? result.message
                    : "Failed to save dictionary word."
            );

        }

        if (!isEditing) {

            currentWordId =
                result.wordId ||
                result.word_id ||
                result.id ||
                (
                    result.word
                        ? result.word.id
                        : null
                );

        }

        alert(
            isEditing
                ? "Dictionary word updated successfully."
                : "Dictionary word created successfully."
        );

        await loadDictionaryWords();

        updateMeaningWordDisplay();

    } catch (error) {

        console.error(
            "Save dictionary word error:",
            error
        );

        alert(
            error.message ||
            "Unable to save dictionary word."
        );

    }

}

// ============================================================
// LOAD DICTIONARY WORDS
// ============================================================

async function loadDictionaryWords() {

    if (!requireAuthentication()) {
        return;
    }

    try {

        const {
            response,
            result
        } =
            await apiRequest(
                `${DICTIONARY_API}/words`,
                {
                    method: "GET"
                }
            );

        console.log(
            "Dictionary words response:",
            result
        );

        if (
            !response.ok ||
            !result ||
            !result.success
        ) {

            throw new Error(
                result &&
                result.message
                    ? result.message
                    : "Failed to load dictionary words."
            );

        }

        const words =
            result.data ||
            result.words ||
            [];

        renderDictionaryWords(
            words
        );

    } catch (error) {

        console.error(
            "Load dictionary words error:",
            error
        );

        renderDictionaryWords(
            []
        );

    }

}

// ============================================================
// RENDER DICTIONARY WORDS
// ============================================================

function renderDictionaryWords(
    words
) {

    const possibleContainers = [
        "dictionaryWords",
        "wordsList",
        "dictionaryList",
        "wordList"
    ];

    let container = null;

    for (
        const id of possibleContainers
    ) {

        const element =
            document.getElementById(id);

        if (element) {

            container =
                element;

            break;

        }

    }

    if (!container) {
        return;
    }

    container.innerHTML = "";

    if (
        !Array.isArray(words) ||
        words.length === 0
    ) {

        container.innerHTML =
            "<p>No dictionary words found.</p>";

        return;

    }

    words.forEach(
        (word) => {

            const item =
                document.createElement(
                    "button"
                );

            item.type =
                "button";

            item.className =
                "dictionary-word-item";

            item.dataset.wordId =
                word.id;

            const englishWord =
                word.english_word ||
                "";

            const hanifiWord =
                word.rohingya_hanifi_word ||
                "";

            const status =
                word.status ||
                "";

            item.innerHTML =
                `
                    <div class="dictionary-word-name">
                        ${escapeHtml(
                            englishWord
                        )}
                    </div>

                    ${
                        hanifiWord
                            ? `
                                <div class="dictionary-word-hanifi">
                                    ${escapeHtml(
                                        hanifiWord
                                    )}
                                </div>
                            `
                            : ""
                    }

                    <div class="dictionary-word-status">
                        Status:
                        ${escapeHtml(
                            status || "—"
                        )}
                    </div>
                `;

            item.addEventListener(
                "click",
                () => {

                    selectDictionaryWord(
                        word
                    );

                }
            );

            container.appendChild(
                item
            );

        }
    );

}

// ============================================================
// SELECT DICTIONARY WORD
// ============================================================

async function selectDictionaryWord(
    word
) {

    if (
        !word ||
        !word.id
    ) {
        return;
    }

    currentWordId =
        Number(word.id);

    console.log(
        "Selected dictionary word:",
        currentWordId
    );

    const englishWord =
        document.getElementById(
            "englishWord"
        );

    const category =
        document.getElementById(
            "category"
        );

    const ipaUK =
        document.getElementById(
            "ipaUK"
        );

    const ipaUS =
        document.getElementById(
            "ipaUS"
        );

    const status =
        document.getElementById(
            "status"
        );

    if (englishWord) {

        englishWord.value =
            word.english_word ||
            "";

    }

    if (category) {

        category.value =
            word.category_id ||
            "";

    }

    const hanifiWordEl = document.getElementById("hanifiWord");
    if (hanifiWordEl) hanifiWordEl.value = word.rohingya_hanifi_word || "";
    const latinWordEl = document.getElementById("latinWord");
    if (latinWordEl) latinWordEl.value = word.rohingya_latin_word || "";

    if (ipaUK) {

        ipaUK.value =
            word.ipa_uk ||
            "";

    }

    if (ipaUS) {

        ipaUS.value =
            word.ipa_us ||
            "";

    }

    if (status) {

        status.value =
            word.status ||
            "draft";

    }

    const currentWordDisplay =
        document.getElementById(
            "currentWordDisplay"
        );

    if (currentWordDisplay) {

        currentWordDisplay.textContent =
            word.english_word ||
            "Selected Word";

    }

    updateMeaningWordDisplay();

    await loadMeanings(
        currentWordId
    );

}

// ============================================================
// MEANING FORM
// ============================================================

function initializeMeaningForm() {

    const saveButton =
        document.getElementById(
            "saveMeaning"
        );

    if (!saveButton) {
        return;
    }

    saveButton.addEventListener(
        "click",
        saveMeaning
    );

}

// ============================================================
// SAVE MEANING
// ============================================================

async function saveMeaning() {

    if (!requireAuthentication()) {
        return;
    }

    if (!currentWordId) {

        alert(
            "Please select or create a dictionary word first."
        );

        return;

    }

    const meaningOrderElement =
        document.getElementById(
            "meaningOrder"
        );

    const partOfSpeechElement =
        document.getElementById(
            "meaningPartOfSpeech"
        );

    const englishDefinitionElement =
        document.getElementById(
            "englishDefinition"
        );

    const hanifiMeaningElement =
        document.getElementById(
            "hanifiMeaning"
        );

    if (
        !meaningOrderElement ||
        !partOfSpeechElement ||
        !englishDefinitionElement ||
        !hanifiMeaningElement
    ) {

        alert(
            "Meaning form is incomplete."
        );

        return;

    }

    const meaningOrder =
        Number(
            meaningOrderElement.value
        );

    const partOfSpeech =
        partOfSpeechElement.value;

    const englishDefinition =
        englishDefinitionElement.value
            .trim();

    const hanifiMeaning =
        hanifiMeaningElement.value
            .trim();

    if (
        !meaningOrder ||
        meaningOrder < 1
    ) {

        alert(
            "Please enter a valid meaning order."
        );

        meaningOrderElement.focus();

        return;

    }

    if (!partOfSpeech) {

        alert(
            "Please select the part of speech."
        );

        partOfSpeechElement.focus();

        return;

    }

    if (!englishDefinition) {

        alert(
            "Please enter the English definition."
        );

        englishDefinitionElement.focus();

        return;

    }

    if (!hanifiMeaning) {

        alert(
            "Please enter the Rohingya Hanifi meaning."
        );

        hanifiMeaningElement.focus();

        return;

    }

    const meaningData = {

        meaning_order:
            meaningOrder,

        part_of_speech:
            partOfSpeech,

        english_definition:
            englishDefinition,

        hanifi_meaning:
            hanifiMeaning,

        examples: (() => {
            const en = document.getElementById("englishExample");
            const ha = document.getElementById("hanifiExample");
            const english_example = en ? en.value.trim() : "";
            const hanifi_example = ha ? ha.value.trim() : "";
            return (english_example || hanifi_example)
                ? [{ english_example, hanifi_example }]
                : [];
        })()

    };

    try {

        const {
            response,
            result
        } =
            await apiRequest(
                window.editingMeaningId
                    ? `${DICTIONARY_API}/${currentWordId}/meanings/${window.editingMeaningId}`
                    : `${DICTIONARY_API}/${currentWordId}/meanings`,
                {
                    method: window.editingMeaningId ? "PUT" : "POST",

                    body:
                        JSON.stringify(
                            meaningData
                        )
                }
            );

        console.log(
            "Meaning save response:",
            result
        );

        if (
            !response.ok ||
            !result ||
            !result.success
        ) {

            throw new Error(
                result &&
                result.message
                    ? result.message
                    : "Failed to save dictionary meaning."
            );

        }

        alert(
            "Dictionary meaning saved successfully."
        );

        window.editingMeaningId = null;
        document.getElementById("saveMeaning").textContent = "Save Meaning";
        clearMeaningForm();

        await loadMeanings(
            currentWordId
        );

    } catch (error) {

        console.error(
            "Save meaning error:",
            error
        );

        alert(
            error.message ||
            "Unable to save dictionary meaning."
        );

    }

}

// ============================================================
// LOAD MEANINGS
// ============================================================

async function loadMeanings(
    wordId
) {

    const list =
        document.getElementById(
            "meaningsList"
        );

    if (!list) {
        return;
    }

    if (!wordId) {

        list.innerHTML =
            `
                <h3>Existing Meanings</h3>
                <p>No word selected.</p>
            `;

        return;

    }

    list.innerHTML =
        `
            <h3>Existing Meanings</h3>
            <p>Loading meanings...</p>
        `;

    try {

        const {
            response,
            result
        } =
            await apiRequest(
                `${DICTIONARY_API}/${wordId}/meanings`,
                {
                    method: "GET"
                }
            );

        console.log(
            "Meanings response:",
            result
        );

        if (
            !response.ok ||
            !result ||
            !result.success
        ) {

            throw new Error(
                result &&
                result.message
                    ? result.message
                    : "Failed to load meanings."
            );

        }

        renderMeanings(
            result.meanings ||
            result.data ||
            []
        );

    } catch (error) {

        console.error(
            "Load meanings error:",
            error
        );

        list.innerHTML =
            `
                <h3>Existing Meanings</h3>
                <p>Unable to load meanings.</p>
            `;

    }

}

// ============================================================
// RENDER MEANINGS
// ============================================================

function renderMeanings(
    meanings
) {

    const list =
        document.getElementById(
            "meaningsList"
        );

    if (!list) {
        return;
    }

    list.innerHTML =
        "<h3>Existing Meanings</h3>";

    if (
        !Array.isArray(meanings) ||
        meanings.length === 0
    ) {

        list.innerHTML +=
            "<p>No meanings added yet.</p>";

        return;

    }

    meanings.forEach(
        (meaning) => {

            const item =
                document.createElement(
                    "div"
                );

            item.className =
                "meaning-item";

            item.innerHTML =
                `
                    <strong>
                        Meaning
                        ${escapeHtml(
                            meaning.meaning_order
                        )}
                    </strong>

                    <p>
                        <strong>Part of Speech:</strong>
                        ${escapeHtml(
                            meaning.part_of_speech
                        )}
                    </p>

                    <p>
                        <strong>English:</strong>
                        ${escapeHtml(
                            meaning.english_definition
                        )}
                    </p>

                    <p>
                        <strong>Rohingya Hanifi:</strong>
                        ${escapeHtml(
                            meaning.hanifi_meaning
                        )}
                    </p>
                `;

            const editBtn = document.createElement("button");
            editBtn.type = "button";
            editBtn.textContent = "✏️ Edit Meaning";
            editBtn.addEventListener("click", () => {
                window.editingMeaningId = meaning.id;
                document.getElementById("meaningOrder").value = meaning.meaning_order || 1;
                document.getElementById("meaningPartOfSpeech").value = meaning.part_of_speech || "";
                document.getElementById("englishDefinition").value = meaning.english_definition || "";
                document.getElementById("hanifiMeaning").value = meaning.hanifi_meaning || "";
                document.getElementById("saveMeaning").textContent = "Update Meaning";
                document.getElementById("hanifiMeaning").focus();
            });
            item.appendChild(editBtn);
            list.appendChild(
                item
            );

        }
    );

}

// ============================================================
// CLEAR MEANING FORM
// ============================================================

function clearMeaningForm() {

    const meaningOrder =
        document.getElementById(
            "meaningOrder"
        );

    const partOfSpeech =
        document.getElementById(
            "meaningPartOfSpeech"
        );

    const englishDefinition =
        document.getElementById(
            "englishDefinition"
        );

    const hanifiMeaning =
        document.getElementById(
            "hanifiMeaning"
        );

    if (meaningOrder) {

        meaningOrder.value =
            "1";

    }

    if (partOfSpeech) {

        partOfSpeech.value =
            "";

    }

    if (englishDefinition) {

        englishDefinition.value =
            "";

    }

    if (hanifiMeaning) {

        hanifiMeaning.value =
            "";

    }

}

// ============================================================
// CURRENT WORD DISPLAY
// ============================================================

function updateMeaningWordDisplay() {

    const display =
        document.getElementById(
            "meaningWordDisplay"
        );

    if (!display) {
        return;
    }

    const englishWord =
        document.getElementById(
            "englishWord"
        );

    const english =
        englishWord
            ? englishWord.value.trim()
            : "";

    display.textContent =
        english ||
        "No word selected";

}

// ============================================================
// SEARCH
// ============================================================

function initializeSearch() {

    const searchButton =
        document.getElementById(
            "searchDictionary"
        );

    const searchInput =
        document.getElementById(
            "dictionarySearch"
        );

    const searchType =
        document.getElementById(
            "dictionarySearchType"
        );

    if (
        !searchButton ||
        !searchInput
    ) {

        return;

    }

    searchButton.addEventListener(
        "click",
        () => {

            searchDictionary(
                searchInput.value,
                searchType
                    ? searchType.value
                    : "english"
            );

        }
    );

    searchInput.addEventListener(
        "keydown",
        (event) => {

            if (
                event.key === "Enter"
            ) {

                event.preventDefault();

                searchDictionary(
                    searchInput.value,
                    searchType
                        ? searchType.value
                        : "english"
                );

            }

        }
    );

}

// ============================================================
// SEARCH DICTIONARY
// ============================================================

async function searchDictionary(
    value,
    type
) {

    const query =
        String(
            value || ""
        )
            .trim()
            .toLowerCase();

    if (!query) {

        await loadDictionaryWords();

        return;

    }

    if (!requireAuthentication()) {
        return;
    }

    try {

        const {
            response,
            result
        } =
            await apiRequest(
                `${DICTIONARY_API}/words`,
                {
                    method: "GET"
                }
            );

        if (
            !response.ok ||
            !result ||
            !result.success
        ) {

            throw new Error(
                result &&
                result.message
                    ? result.message
                    : "Failed to load dictionary."
            );

        }

        const words =
            result.data ||
            result.words ||
            [];

        const searchType =
            type ===
            "rohingya_hanifi"
                ? "rohingya_hanifi"
                : "english";

        const filtered =
            words.filter(
                (word) => {

                    if (
                        searchType ===
                        "rohingya_hanifi"
                    ) {

                        return String(
                            word.rohingya_hanifi_word ||
                            ""
                        )
                            .toLowerCase()
                            .includes(query);

                    }

                    return String(
                        word.english_word ||
                        ""
                    )
                        .toLowerCase()
                        .includes(query);

                }
            );

        renderDictionaryWords(
            filtered
        );

    } catch (error) {

        console.error(
            "Dictionary search error:",
            error
        );

        renderDictionaryWords(
            []
        );

    }

}

// ============================================================
// HTML ESCAPE
// ============================================================

function escapeHtml(
    value
) {

    if (
        value === null ||
        value === undefined
    ) {

        return "";

    }

    return String(value)
        .replaceAll(
            "&",
            "&amp;"
        )
        .replaceAll(
            "<",
            "&lt;"
        )
        .replaceAll(
            ">",
            "&gt;"
        )
        .replaceAll(
            '"',
            "&quot;"
        )
        .replaceAll(
            "'",
            "&#039;"
        );

}