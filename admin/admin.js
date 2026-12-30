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
        "Team Users": "users.html",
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

    return localStorage.getItem(TOKEN_KEY) ||
        sessionStorage.getItem(TOKEN_KEY);

}

// ============================================================

function getStoredUser() {

    const user =
        localStorage.getItem(USER_KEY) ||
        sessionStorage.getItem(USER_KEY);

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
    user,
    remember = true
) {

    clearAuthentication();

    const storage = remember ? localStorage : sessionStorage;

    storage.setItem(
        TOKEN_KEY,
        token
    );

    storage.setItem(
        USER_KEY,
        JSON.stringify(user)
    );

}

// ============================================================

function clearAuthentication() {

    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(USER_KEY);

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

    const togglePassword =
        document.getElementById("togglePassword");
    const passwordElement =
        document.getElementById("password");

    if (togglePassword && passwordElement) {
        togglePassword.addEventListener("click", () => {
            const showing = passwordElement.type === "text";
            passwordElement.type = showing ? "password" : "text";
            togglePassword.textContent = showing ? "Show" : "Hide";
            togglePassword.setAttribute(
                "aria-label",
                showing ? "Show password" : "Hide password"
            );
            togglePassword.setAttribute(
                "aria-pressed",
                showing ? "false" : "true"
            );
            passwordElement.focus();
        });
    }

}

function setLoginMessage(message, isError = false) {
    const messageElement = document.getElementById("loginMessage");
    if (!messageElement) return;
    messageElement.textContent = message || "";
    messageElement.classList.toggle("error", Boolean(isError));
}

function setLoginLoading(isLoading) {
    const button = document.getElementById("loginButton");
    if (!button) return;
    button.disabled = Boolean(isLoading);
    button.textContent = isLoading ? "Signing in…" : "Sign in";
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

        setLoginMessage("Login form is incomplete.", true);

        return;

    }

    const email =
        usernameElement.value
            .trim()
            .toLowerCase();

    const password =
        passwordElement.value;

    if (!email || !password) {

        setLoginMessage("Email and password are required.", true);

        return;

    }

    setLoginMessage("");
    setLoginLoading(true);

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
                            password,
                            totp_code: (document.getElementById("totpCode") || {}).value || undefined
                        })
                }
            );

        const result =
            await response.json();

        if (
            !response.ok ||
            !result.success
        ) {
            if (result.code === "totp_required" || result.code === "totp_invalid") {
                const f = document.getElementById("totpField");
                if (f) f.style.display = "block";
                const c = document.getElementById("totpCode");
                if (c) c.focus();
            }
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

        if (result.user && result.user.role === "viewer") {
            setLoginMessage(
                "This is a public learner account. Taking you to the public Account page…",
                true
            );
            window.setTimeout(() => {
                window.location.href = "/account.html";
            }, 900);
            return;
        }

        const rememberElement =
            document.getElementById("rememberMe");

        saveAuthentication(
            result.token,
            result.user,
            !rememberElement || rememberElement.checked
        );

        setLoginMessage("Sign in successful. Opening dashboard…");

        window.location.href =
            "dashboard.html";

    } catch (error) {

        console.error(
            "Login error:",
            error
        );

        setLoginLoading(false);

        setLoginMessage(
            error.message || "Unable to sign in. Please try again.",
            true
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

    const storedUser = getStoredUser();
    const welcome = document.getElementById("dashboardWelcome");
    if (welcome && storedUser) {
        const name = storedUser.full_name || storedUser.name || "";
        const role = storedUser.role
            ? String(storedUser.role).replace(/_/g, " ")
            : "";
        welcome.textContent = name
            ? `Welcome back, ${name}${role ? ` (${role})` : ""}. Here is your dictionary work at a glance.`
            : "Welcome back. Here is your dictionary work at a glance.";
    }

    const dateElement = document.getElementById("dashboardDate");
    if (dateElement) {
        dateElement.textContent = new Intl.DateTimeFormat("en-GB", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
            timeZone: "Asia/Dhaka"
        }).format(new Date());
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
            '<p class="dashboard-empty">Loading dictionary words…</p>';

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
                '<p class="dashboard-empty">Unable to load dictionary words. Please refresh the page.</p>';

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
            '<p class="dashboard-empty">No dictionary words yet. Use Add Dictionary Word to create the first entry.</p>';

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

            const latinWord =
                word.rohingya_latin_word ||
                "";

            const status =
                word.status ||
                "draft";

            const statusLabel =
                String(status).replace(/_/g, " ");

            const statusClass =
                "status-" + String(status).replace(/_/g, "-");

            item.innerHTML =
                `
                    <span class="recent-word-main">
                        <span class="recent-word-name">
                            ${escapeHtml(englishWord)}
                        </span>
                        <span class="recent-word-forms">
                            ${hanifiWord ? `<span class="recent-word-hanifi" lang="rhg" dir="rtl">${escapeHtml(hanifiWord)}</span>` : ""}
                            ${latinWord ? `<span class="recent-word-latin">${escapeHtml(latinWord)}</span>` : ""}
                        </span>
                    </span>
                    <span class="recent-word-meta">
                        <span class="recent-word-status ${escapeHtml(statusClass)}">
                            ${escapeHtml(statusLabel)}
                        </span>
                        <span class="recent-word-arrow" aria-hidden="true">›</span>
                    </span>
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

    initializeRelationshipsMediaHistory();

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
                    <p class="dashboard-empty">Select a word first, then add its meanings here.</p>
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
                        <p class="dashboard-empty">Select a word first, then add its meanings here.</p>
                    `;

            }

            document.querySelectorAll(".dictionary-word-item.selected")
                .forEach((item) => item.classList.remove("selected"));

            showTab(
                "generalTab",
                "generalContent"
            );

            const englishWord = document.getElementById("englishWord");
            if (englishWord) englishWord.focus();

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

    if (contentId === "relationshipsContent" && currentWordId) {
        loadRelationships(currentWordId);
    }
    if (contentId === "mediaContent" && currentWordId) {
        loadMedia(currentWordId);
    }
    if (contentId === "historyContent" && currentWordId) {
        loadHistory(currentWordId);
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

    const datalist = document.getElementById("relationshipWordOptions");
    if (datalist && Array.isArray(words)) {
        datalist.innerHTML = words.map((w) =>
            `<option value="${escapeHtml(w.english_word || "")}">` +
            `${escapeHtml(w.rohingya_latin_word || w.rohingya_hanifi_word || "")}</option>`
        ).join("");
    }

    const countBadge = document.getElementById("dictionaryWordCount");
    if (countBadge) {
        countBadge.textContent = Array.isArray(words) ? String(words.length) : "0";
    }

    if (
        !Array.isArray(words) ||
        words.length === 0
    ) {

        container.innerHTML =
            '<p class="dashboard-empty">No dictionary words found. Press New Word to create an entry.</p>';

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
                "dictionary-word-item" +
                (Number(word.id) === Number(currentWordId) ? " selected" : "");

            item.dataset.wordId =
                word.id;

            const englishWord =
                word.english_word ||
                "Unnamed word";

            const hanifiWord =
                word.rohingya_hanifi_word ||
                "";

            const latinWord =
                word.rohingya_latin_word ||
                "";

            const status =
                word.status ||
                "draft";

            const statusLabel =
                String(status).replace(/_/g, " ");

            const statusClass =
                "status-" + String(status).replace(/_/g, "-");

            item.innerHTML =
                `
                    <span class="dictionary-word-main">
                        <span class="dictionary-word-name">
                            ${escapeHtml(englishWord)}
                        </span>
                        <span class="dictionary-word-forms">
                            ${hanifiWord ? `<span class="dictionary-word-hanifi" lang="rhg" dir="rtl">${escapeHtml(hanifiWord)}</span>` : ""}
                            ${latinWord ? `<span class="dictionary-word-latin">${escapeHtml(latinWord)}</span>` : ""}
                        </span>
                    </span>
                    <span class="dictionary-word-meta">
                        <span class="dictionary-word-status ${escapeHtml(statusClass)}">
                            ${escapeHtml(statusLabel)}
                        </span>
                        <span class="dictionary-word-arrow" aria-hidden="true">›</span>
                    </span>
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

    document.querySelectorAll(".dictionary-word-item")
        .forEach((item) => {
            item.classList.toggle(
                "selected",
                Number(item.dataset.wordId) === currentWordId
            );
        });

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

    const wfBadge = document.getElementById("workflowBadge");
    if (wfBadge) { const s = word.status || "draft"; wfBadge.textContent = s.replace(/_/g, " "); wfBadge.className = "dictionary-word-status status-" + s.replace(/_/g, "-"); }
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

    loadRelationships(currentWordId);
    loadMedia(currentWordId);
    loadHistory(currentWordId);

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


    if (
        !meaningOrderElement ||
        !partOfSpeechElement ||
        !englishDefinitionElement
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
    const hanifiMeaning = document.getElementById("hanifiMeaning")?.value.trim() || "";
    const latinMeaning = document.getElementById("latinMeaning")?.value.trim() || "";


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

    const meaningData = {

        meaning_order:
            meaningOrder,

        part_of_speech:
            partOfSpeech,

        english_definition:
            englishDefinition,
        hanifi_meaning: hanifiMeaning,
        latin_meaning: latinMeaning,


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
                <p class="dashboard-empty">Select a word first, then add its meanings here.</p>
            `;

        return;

    }

    list.innerHTML =
        `
            <h3>Existing Meanings</h3>
            <p class="dashboard-empty">Loading meanings…</p>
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
                <p class="dashboard-empty">Unable to load meanings. Please refresh the page.</p>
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
            '<p class="dashboard-empty">No meanings yet. Choose the part of speech, write the English definition, then press Save Meaning.</p>';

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
                    <div class="meaning-item-heading">
                        <span class="meaning-number">
                            Meaning ${escapeHtml(meaning.meaning_order || "")}
                        </span>
                        <span class="part-of-speech-pill">
                            ${escapeHtml(String(meaning.part_of_speech || "other").replace(/_/g, " "))}
                        </span>
                    </div>
                    <p>
                        <strong>English definition:</strong>
                        ${escapeHtml(meaning.english_definition || "")}
                    </p>
                    <p class="meaning-hanifi" lang="rhg" dir="rtl">${escapeHtml(meaning.hanifi_meaning || "")}</p>
                    <p><strong>Rohingya Latin:</strong> ${escapeHtml(meaning.latin_meaning || "")}</p>
                    ${meaning.english_example ? `<p><strong>English example:</strong> ${escapeHtml(meaning.english_example)}</p>` : ""}
                    ${meaning.hanifi_example ? `<p lang="rhg" dir="rtl"><strong>Hanifi example:</strong> ${escapeHtml(meaning.hanifi_example)}</p>` : ""}
                `;

            const editBtn = document.createElement("button");
            editBtn.type = "button";
            editBtn.className = "meaning-edit-button";
            editBtn.textContent = "Edit this meaning";
            editBtn.addEventListener("click", () => {
                window.editingMeaningId = meaning.id;
                document.getElementById("meaningOrder").value = meaning.meaning_order || 1;
                document.getElementById("meaningPartOfSpeech").value = meaning.part_of_speech || "";
                document.getElementById("englishDefinition").value = meaning.english_definition || "";
                document.getElementById("hanifiMeaning").value = meaning.hanifi_meaning || "";
                document.getElementById("latinMeaning").value = meaning.latin_meaning || "";
                const enEx = document.getElementById("englishExample");
                if (enEx) enEx.value = meaning.english_example || "";
                const haEx = document.getElementById("hanifiExample");
                if (haEx) haEx.value = meaning.hanifi_example || "";
                document.getElementById("saveMeaning").textContent = "Update Meaning";
                document.getElementById("englishDefinition").focus();
            });
            item.appendChild(editBtn);
            const delBtn = document.createElement("button");
            delBtn.type = "button";
            delBtn.className = "meaning-delete-button";
            delBtn.textContent = "Delete this meaning";
            delBtn.addEventListener("click", async () => {
                if (delBtn.dataset.armed !== "1") {
                    delBtn.dataset.armed = "1";
                    delBtn.textContent = "Click again to confirm delete";
                    setTimeout(() => { delBtn.dataset.armed = ""; delBtn.textContent = "Delete this meaning"; }, 4000);
                    return;
                }
                try {
                    await apiRequest(`${DICTIONARY_API}/${currentWordId}/meanings/${meaning.id}`, { method: "DELETE" });
                    if (typeof loadMeanings === "function") loadMeanings(currentWordId);
                    else item.remove();
                } catch (e) { alert(e.message); }
            });
            item.appendChild(delBtn);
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
    const hanifiMeaning = document.getElementById("hanifiMeaning");
    if (hanifiMeaning) hanifiMeaning.value = "";
    const latinMeaning = document.getElementById("latinMeaning");
    if (latinMeaning) latinMeaning.value = "";
    const englishExample = document.getElementById("englishExample");
    if (englishExample) englishExample.value = "";
    const hanifiExample = document.getElementById("hanifiExample");
    if (hanifiExample) hanifiExample.value = "";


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
                (word) =>
                    [word.english_word, word.rohingya_hanifi_word, word.rohingya_latin_word]
                        .some((value) =>
                            String(value || "").toLowerCase().includes(query)
                        )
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
// ============================================================
// RELATIONSHIPS, MEDIA (IMAGE + AUDIO), AND HISTORY
// ============================================================

let recordedAudioBlob = null;
let mediaRecorder = null;
let recordedChunks = [];

function initializeRelationshipsMediaHistory() {
    document.querySelectorAll(".add-relationship-btn").forEach((btn) => {
        btn.addEventListener("click", () =>
            addRelationship(btn.dataset.type, btn.dataset.input));
    });
    document.querySelectorAll(".relationship-add-row input").forEach((input) => {
        input.addEventListener("keydown", (event) => {
            if (event.key === "Enter") {
                const btn = input.parentElement.querySelector(".add-relationship-btn");
                if (btn) addRelationship(btn.dataset.type, btn.dataset.input);
            }
        });
    });
    const addImg = document.getElementById("addImage");
    if (addImg) addImg.addEventListener("click", () => uploadMedia("image"));
    const addAud = document.getElementById("addAudio");
    if (addAud) addAud.addEventListener("click", () => uploadMedia("audio"));
    const rec = document.getElementById("recordAudio");
    if (rec) rec.addEventListener("click", startRecording);
    const stop = document.getElementById("stopRecording");
    if (stop) stop.addEventListener("click", stopRecording);
    const audioLanguage = document.getElementById("audioLanguage");
    if (audioLanguage) {
        audioLanguage.addEventListener("change", updateAudioVoiceHelp);
        updateAudioVoiceHelp();
    }
}

function audioVoiceLabel(language) {
    return {
        rohingya_hanifi: "Rohingya — human native speaker",
        english_uk: "English UK — Kokoro AI Emma",
        english_us: "English US — Kokoro AI Heart",
        english: "English (legacy)"
    }[language] || "Rohingya — human native speaker";
}

function updateAudioVoiceHelp() {
    const language = document.getElementById("audioLanguage")?.value;
    const help = document.getElementById("audioVoiceHelp");
    const speaker = document.getElementById("audioSpeaker");
    const consent = document.getElementById("audioConsent");
    const record = document.getElementById("recordAudio");
    if (!help || !speaker || !consent || !record) return;
    if (language === "english_uk" || language === "english_us") {
        const voice = language === "english_uk" ? "Emma (British)" : "Heart (American)";
        help.textContent = `Upload the generated Kokoro AI ${voice} pronunciation file. ` +
            "This is AI-generated English audio, so human speaker consent is not required. " +
            "Preview it before uploading.";
        speaker.value = `Kokoro AI — ${voice}`;
        speaker.disabled = true;
        consent.checked = false;
        consent.disabled = true;
        record.disabled = true;
    } else {
        help.textContent = "Record or upload a human Rohingya pronunciation and confirm consent.";
        speaker.disabled = false;
        if (speaker.value.startsWith("Kokoro AI")) speaker.value = "";
        consent.disabled = false;
        record.disabled = false;
    }
}

function requireSelectedWord() {
    if (!currentWordId) {
        alert("Please select or create a dictionary word first.");
        return false;
    }
    return true;
}

async function loadRelationships(wordId) {
    try {
        const { response, result } = await apiRequest(
            `${DICTIONARY_API}/${wordId}/relationships`, { method: "GET" });
        if (!response.ok || !result.success) throw new Error(result.message || "Failed to load relationships.");
        const rel = result.relationships || {};
        renderRelationshipList("synonymsList", rel.synonyms, "synonym", "No synonyms added.");
        renderRelationshipList("antonymsList", rel.antonyms, "antonym", "No antonyms added.");
        renderRelationshipList("relatedWordsList", rel.related_words, "related_word", "No related words added.");
        renderRelationshipList("derivedWordsList", rel.derived_words, "derived_word", "No derived words added.");
        renderRelationshipList("wordFormsList", rel.word_forms, "word_form", "No word forms added.");
    } catch (error) {
        console.error("Load relationships error:", error);
    }
}

function renderRelationshipList(elementId, items, type, emptyText) {
    const el = document.getElementById(elementId);
    if (!el) return;
    if (!Array.isArray(items) || items.length === 0) {
        el.innerHTML = `<p>${escapeHtml(emptyText)}</p>`;
        return;
    }
    el.innerHTML = "";
    items.forEach((item) => {
        const row = document.createElement("div");
        row.className = "relationship-item";
        row.innerHTML = `<span>${escapeHtml(item.value || "")}</span>`;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.textContent = "Delete";
        btn.addEventListener("click", () => deleteRelationship(type, item.id));
        row.appendChild(btn);
        el.appendChild(row);
    });
}

async function addRelationship(type, inputId) {
    if (!requireAuthentication() || !requireSelectedWord()) return;
    const valueInput = document.getElementById(inputId);
    const value = valueInput.value.trim();
    const message = document.getElementById("relationshipMessage");
    if (!value) { message.textContent = "Please type a word first."; return; }
    try {
        const { response, result } = await apiRequest(
            `${DICTIONARY_API}/${currentWordId}/relationships`,
            { method: "POST", body: JSON.stringify({ type, value }) });
        if (!response.ok || !result.success) throw new Error(result.message || "Failed to add relationship.");
        valueInput.value = "";
        message.textContent = "Relationship added.";
        await loadRelationships(currentWordId);
        loadHistory(currentWordId);
    } catch (error) {
        message.textContent = error.message;
    }
}

async function deleteRelationship(type, relationshipId) {
    if (!requireSelectedWord()) return;
    if (!confirm("Delete this relationship?")) return;
    try {
        const { response, result } = await apiRequest(
            `${DICTIONARY_API}/${currentWordId}/relationships/${type}/${relationshipId}`,
            { method: "DELETE" });
        if (!response.ok || !result.success) throw new Error(result.message || "Failed to delete.");
        await loadRelationships(currentWordId);
        loadHistory(currentWordId);
    } catch (error) {
        alert(error.message);
    }
}

function fileToDataUrl(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

async function loadMedia(wordId) {
    try {
        const { response, result } = await apiRequest(
            `${DICTIONARY_API}/${wordId}/media`, { method: "GET" });
        if (!response.ok || !result.success) throw new Error(result.message || "Failed to load media.");
        const meaningSelect = document.getElementById("audioMeaning");
        if (meaningSelect) {
            const selected = meaningSelect.value;
            try {
                const meaningResult = await apiRequest(`${DICTIONARY_API}/${wordId}/meanings`, { method: "GET" });
                const meanings = meaningResult.result.meanings || meaningResult.result.data || [];
                meaningSelect.innerHTML = meanings.length ? meanings.map((m) =>
                    `<option value="${m.id}">Meaning ${escapeHtml(m.meaning_order)} (${escapeHtml(m.part_of_speech)}): ${escapeHtml(String(m.english_definition || "").slice(0, 70))}</option>`).join("")
                    : '<option value="">No meanings yet — add a meaning first</option>';
                if (selected) meaningSelect.value = selected;
            } catch { meaningSelect.innerHTML = '<option value="">Could not load meanings</option>'; }
        }
        const imagesEl = document.getElementById("imagesList");
        const audioEl = document.getElementById("audioList");
        if (imagesEl) {
            imagesEl.innerHTML = "";
            if (!result.images.length) imagesEl.innerHTML = "<p>No images added.</p>";
            result.images.forEach((img) => {
                const card = document.createElement("div");
                card.className = "media-card";
                card.innerHTML =
                    `<img src="${escapeHtml(img.image_path)}" alt="${escapeHtml(img.caption || "Dictionary image")}">` +
                    (img.caption ? `<p>${escapeHtml(img.caption)}</p>` : "") +
                    (img.credit ? `<p>Credit: ${escapeHtml(img.credit)}</p>` : "");
                const btn = document.createElement("button");
                btn.type = "button"; btn.textContent = "Delete image";
                btn.addEventListener("click", () => deleteMedia("image", img.id, btn));
                card.appendChild(btn);
                imagesEl.appendChild(card);
            });
        }
        if (audioEl) {
            audioEl.innerHTML = "";
            if (!result.audio.length) audioEl.innerHTML = "<p>No audio added.</p>";
            result.audio.forEach((aud) => {
                const card = document.createElement("div");
                card.className = "media-card";
                card.innerHTML =
                    `<p><strong>${escapeHtml({word:"Word",definition:"Definition",example:"Example"}[aud.audio_type] || "Word")} audio</strong> — ${escapeHtml(audioVoiceLabel(aud.language))}` +
                    `${aud.speaker ? " — " + escapeHtml(aud.speaker) : ""}</p>` +
                    `<audio controls src="${escapeHtml(aud.audio_path)}"></audio>`;
                const btn = document.createElement("button");
                btn.type = "button"; btn.textContent = "Delete audio";
                btn.addEventListener("click", () => deleteMedia("audio", aud.id, btn));
                card.appendChild(btn);
                audioEl.appendChild(card);
            });
        }
    } catch (error) {
        console.error("Load media error:", error);
    }
}

async function uploadMedia(kind) {
    if (!requireAuthentication() || !requireSelectedWord()) return;
    const message = document.getElementById("mediaMessage");
    try {
        let file = null;
        let dataUrl = null;
        let fileName = null;
        if (kind === "image") {
            file = document.getElementById("imageFile").files[0];
            if (!file) throw new Error("Please choose an image file first.");
            if (file.size > 2 * 1024 * 1024) throw new Error("Image is too large. Maximum 2 MB.");
            dataUrl = await fileToDataUrl(file);
            fileName = file.name;
        } else {
            const audioLanguage = document.getElementById("audioLanguage").value;
            if (document.getElementById("audioType").value !== "word" && !document.getElementById("audioMeaning").value) {
                throw new Error("Choose which meaning this definition/example audio belongs to.");
            }
            if (audioLanguage === "rohingya_hanifi" &&
                !document.getElementById("audioConsent").checked) {
                throw new Error("Please confirm the Rohingya speaker gave consent.");
            }
            if (audioLanguage !== "rohingya_hanifi" &&
                !document.getElementById("audioFile").files[0]) {
                throw new Error("Please choose the generated Kokoro English audio file.");
            }
            file = document.getElementById("audioFile").files[0];
            if (file) {
                if (file.size > 3 * 1024 * 1024) throw new Error("Audio is too large. Maximum 3 MB.");
                dataUrl = await fileToDataUrl(file);
                fileName = file.name;
            } else if (recordedAudioBlob) {
                if (recordedAudioBlob.size > 3 * 1024 * 1024) throw new Error("Recording is too large. Maximum 3 MB.");
                dataUrl = await fileToDataUrl(recordedAudioBlob);
                fileName = recordedAudioBlob.type.includes("mp4") ? "recording.m4a" : recordedAudioBlob.type.includes("ogg") ? "recording.ogg" : "recording.webm";
            } else {
                throw new Error("Please choose an audio file or record first.");
            }
        }
        const payload = kind === "image"
            ? { kind, data_url: dataUrl, file_name: fileName,
                caption: document.getElementById("imageCaption").value,
                credit: document.getElementById("imageCredit").value }
            : { kind, data_url: dataUrl, file_name: fileName,
                language: document.getElementById("audioLanguage").value,
                audio_type: document.getElementById("audioType").value,
                meaning_id: document.getElementById("audioMeaning").value || null,
                speaker: document.getElementById("audioSpeaker").value,
                consent: document.getElementById("audioLanguage").value !== "rohingya_hanifi" ||
                    document.getElementById("audioConsent").checked };
        message.textContent = "Uploading...";
        const { response, result } = await apiRequest(
            `${DICTIONARY_API}/${currentWordId}/media`,
            { method: "POST", body: JSON.stringify(payload) });
        if (!response.ok || !result.success) throw new Error(result.message || "Upload failed.");
        message.textContent = kind === "image" ? "Image uploaded." : "Audio uploaded. It will play on the public dictionary entry.";
        recordedAudioBlob = null;
        await loadMedia(currentWordId);
        loadHistory(currentWordId);
    } catch (error) {
        message.textContent = error.message;
    }
}

async function deleteMedia(kind, mediaId, button) {
    if (!requireSelectedWord()) return;
    if (button && button.dataset.confirmDelete !== "yes") {
        button.dataset.confirmDelete = "yes";
        button.textContent = `Click again to delete this ${kind}`;
        return;
    }
    try {
        const { response, result } = await apiRequest(
            `${DICTIONARY_API}/${currentWordId}/media/${kind}/${mediaId}`,
            { method: "DELETE" });
        if (!response.ok || !result.success) throw new Error(result.message || "Failed to delete media.");
        await loadMedia(currentWordId);
        loadHistory(currentWordId);
    } catch (error) {
        alert(error.message);
    }
}

async function startRecording() {
    const status = document.getElementById("recordingStatus");
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        recordedChunks = [];
        mediaRecorder = new MediaRecorder(stream);
        mediaRecorder.ondataavailable = (e) => { if (e.data.size) recordedChunks.push(e.data); };
        mediaRecorder.onstop = () => {
            recordedAudioBlob = new Blob(recordedChunks, { type: (mediaRecorder.mimeType || "audio/webm").split(";")[0] });
            stream.getTracks().forEach((t) => t.stop());
            const preview = document.getElementById("recordingPreview");
            preview.src = URL.createObjectURL(recordedAudioBlob);
            preview.style.display = "block";
            status.textContent = "Recording ready. Preview it, confirm consent, then press Upload Audio."; document.getElementById("audioFile").value = "";
            document.getElementById("recordAudio").disabled = false;
            document.getElementById("stopRecording").disabled = true;
        };
        mediaRecorder.start();
        status.textContent = "Recording... speak now.";
        document.getElementById("recordAudio").disabled = true;
        document.getElementById("stopRecording").disabled = false;
    } catch (error) {
        status.textContent = "Microphone not allowed. Please allow microphone or upload a file.";
    }
}

function stopRecording() {
    if (mediaRecorder && mediaRecorder.state !== "inactive") mediaRecorder.stop();
}

async function loadHistory(wordId) {
    const el = document.getElementById("historyList");
    if (!el) return;
    try {
        const { response, result } = await apiRequest(
            `${DICTIONARY_API}/${wordId}/history`, { method: "GET" });
        if (!response.ok || !result.success) throw new Error(result.message || "Failed to load history.");
        if (!result.history.length) {
            el.innerHTML = "<p>No history yet. Changes you make from now will appear here.</p>";
            return;
        }
        el.innerHTML = result.history.map((h) => {
            const when = h.created_at ? new Date(h.created_at).toLocaleString() : "";
            return `<div class="history-item">
                <strong>${escapeHtml(h.action.replace(/_/g, " "))}</strong>
                <span>${escapeHtml(when)}${h.user_name ? " — " + escapeHtml(h.user_name) : ""}</span>
                ${h.details ? `<p>${escapeHtml(h.details)}</p>` : ""}
            </div>`;
        }).join("");
    } catch (error) {
        el.innerHTML = `<p>${escapeHtml(error.message)}</p>`;
    }
}

// ============================================================
// BULK IMPORT DRAFTS FROM RLC WORD-LIST CSV
// ============================================================
function parseCsv(text) {
    const rows = []; let row = [], cell = "", quoted = false;
    for (let i = 0; i < text.length; i++) {
        const c = text[i];
        if (quoted) {
            if (c === '"') { if (text[i+1] === '"') { cell += '"'; i++; } else quoted = false; }
            else cell += c;
        } else if (c === '"') quoted = true;
        else if (c === ',') { row.push(cell); cell = ""; }
        else if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ""; }
        else if (c !== '\r') cell += c;
    }
    if (cell || row.length) { row.push(cell); rows.push(row); }
    return rows.filter(r => r.some(v => String(v).trim()));
}
function firstDefinition(defs) {
    const text = String(defs || "").trim();
    const m = text.match(/^1\.\s*([\s\S]*?)(?:\n2\.|$)/);
    return (m ? m[1] : text).trim();
}
function relationList(text, limit) {
    const first = String(text || "").split("\n")[0].replace(/^\d+\.\s*/, "");
    return [...new Set(first.split(",").map(v => v.replace(/\s*\([^)]*\)\s*/g, "").trim()).filter(Boolean))].slice(0, limit || 6);
}
async function bulkImportDrafts() {
    const input = document.getElementById("bulkImportFile");
    const message = document.getElementById("bulkImportMessage");
    if (!input || !input.files.length) { if (message) message.textContent = "Choose a CSV file first."; return; }
    if (message) message.textContent = "Importing drafts…";
    try {
        const rows = parseCsv(await input.files[0].text());
        const header = rows[0].map(h => h.trim().toLowerCase());
        const col = name => header.indexOf(name);
        const grouped = new Map();
        for (const r of rows.slice(1)) {
            const word = (r[col("english word")] || "").trim();
            if (!word) continue;
            if (!grouped.has(word.toLowerCase())) grouped.set(word.toLowerCase(), {
                english_word: word, meanings: [], synonyms: [], antonyms: [],
                derived_words: [], word_forms: [], related_words: [] });
            const item = grouped.get(word.toLowerCase());
            item.meanings.push({
                part_of_speech: (r[col("part of speech")] || "").trim(),
                english_definition: firstDefinition(r[col("definitions")]),
                english_example: col("english example") >= 0 ? (r[col("english example")] || "").trim() : ""
            });
            for (const [key, name] of [["synonyms","synonyms"],["antonyms","antonyms"],["derived_words","derived words"],["word_forms","word forms"]]) {
                for (const v of relationList(r[col(name)])) if (!item[key].includes(v)) item[key].push(v);
            }
        }
        const words = [...grouped.values()];
        let created = 0, skipped = 0, failed = 0;
        for (let i = 0; i < words.length; i += 50) {
            const { response, result } = await apiRequest(`${DICTIONARY_API}/bulk-drafts`, {
                method: "POST", body: JSON.stringify({ words: words.slice(i, i + 50) }) });
            if (!response.ok || !result.success) throw new Error(result.message || "Bulk import failed.");
            created += result.created.length; skipped += result.skipped.length; failed += result.failed.length;
            if (message) message.textContent = `Importing… created ${created}, skipped ${skipped}, failed ${failed}`;
        }
        if (message) message.textContent = `Done. Created ${created} drafts, skipped ${skipped} existing, failed ${failed}. Rohingya Hanifi/Latin are blank for team checking.`;
        if (typeof loadDictionaryWords === "function") loadDictionaryWords();
    } catch (error) {
        if (message) message.textContent = error.message || "Bulk import failed.";
    }
}
document.addEventListener("DOMContentLoaded", () => {
    const btn = document.getElementById("bulkImportButton");
    if (btn) btn.addEventListener("click", bulkImportDrafts);
});

// ============================================================
// BULK UPLOAD ENGLISH AUDIO (word-kind-uk/us.mp3)
// ============================================================
async function readStoredZip(zipFile) {
    const buf = new Uint8Array(await zipFile.arrayBuffer());
    const view = new DataView(buf.buffer);
    const out = [];
    let offset = 0;
    while (offset + 30 <= buf.length && view.getUint32(offset, true) === 0x04034b50) {
        const method = view.getUint16(offset + 8, true);
        const size = view.getUint32(offset + 18, true);
        const nameLen = view.getUint16(offset + 26, true);
        const extraLen = view.getUint16(offset + 28, true);
        const name = new TextDecoder().decode(buf.slice(offset + 30, offset + 30 + nameLen));
        const start = offset + 30 + nameLen + extraLen;
        if (method === 0 && name.toLowerCase().endsWith(".mp3")) {
            out.push(new File([buf.slice(start, start + size)], name.split("/").pop(), { type: "audio/mpeg" }));
        }
        offset = start + size;
    }
    return out;
}
async function bulkUploadAudio() {
    const input = document.getElementById("bulkAudioFiles");
    const message = document.getElementById("bulkAudioMessage");
    if (!input || !input.files.length) { if (message) message.textContent = "Choose MP3 files first."; return; }
    try {
        if (message) message.textContent = "Loading words…";
        const wordsResult = await apiRequest(`${DICTIONARY_API}/words`, { method: "GET" });
        const allWords = wordsResult.result.words || wordsResult.result.data || [];
        const bySlug = new Map(allWords.map(w => [String(w.english_word).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, ""), w]));
        const meaningCache = new Map(), mediaCache = new Map();
        let uploaded = 0, skipped = 0, failed = 0;
        const files = [];
        for (const f of input.files) {
            if (f.name.toLowerCase().endsWith(".zip")) files.push(...await readStoredZip(f));
            else files.push(f);
        }
        for (const file of files) {
            const m = file.name.toLowerCase().match(/^(.+)-(word|definition|example)-(uk|us)\.mp3$/);
            if (!m) { failed++; continue; }
            const [, slug, kind, voice] = m;
            const word = bySlug.get(slug);
            if (!word) { failed++; continue; }
            try {
                if (!mediaCache.has(word.id)) {
                    const r = await apiRequest(`${DICTIONARY_API}/${word.id}/media`, { method: "GET" });
                    mediaCache.set(word.id, r.result.audio || []);
                }
                const language = voice === "uk" ? "english_uk" : "english_us";
                if (mediaCache.get(word.id).some(a => a.audio_type === kind && a.language === language)) { skipped++; continue; }
                let meaningId = null;
                if (kind !== "word") {
                    if (!meaningCache.has(word.id)) {
                        const r = await apiRequest(`${DICTIONARY_API}/${word.id}/meanings`, { method: "GET" });
                        const meanings = r.result.meanings || r.result.data || [];
                        meaningCache.set(word.id, meanings.length ? meanings[0].id : null);
                    }
                    meaningId = meaningCache.get(word.id);
                    if (!meaningId) { failed++; continue; }
                }
                const payload = { kind: "audio", data_url: await fileToDataUrl(file), file_name: file.name,
                    language, audio_type: kind, meaning_id: meaningId,
                    speaker: voice === "uk" ? "Kokoro AI Emma" : "Kokoro AI Heart", consent: true };
                const { response, result } = await apiRequest(`${DICTIONARY_API}/${word.id}/media`,
                    { method: "POST", body: JSON.stringify(payload) });
                if (!response.ok || !result.success) throw new Error(result.message || "Upload failed");
                mediaCache.get(word.id).push({ audio_type: kind, language });
                uploaded++;
            } catch (e) { failed++; }
            if (message) message.textContent = `Uploading… uploaded ${uploaded}, skipped ${skipped}, failed ${failed}`;
        }
        if (message) message.textContent = `Done. Uploaded ${uploaded} audio clips, skipped ${skipped} existing, failed ${failed}.`;
    } catch (error) {
        if (message) message.textContent = error.message || "Bulk audio upload failed.";
    }
}
document.addEventListener("DOMContentLoaded", () => {
    const btn = document.getElementById("bulkAudioButton");
    if (btn) btn.addEventListener("click", bulkUploadAudio);
});

// Review workflow buttons
async function workflowTransition(action) {
    const msg = document.getElementById("workflowMessage");
    if (!currentWordId) { if (msg) msg.textContent = "Select a word first."; return; }
    let override = false;
    try {
        let data = await apiRequest(`${DICTIONARY_API}/${currentWordId}/transition`,
            { method: "POST", body: JSON.stringify({ action }) });
        if (msg) msg.textContent = data.message || "Done.";
        const badge = document.getElementById("workflowBadge");
        if (badge && data.status) { badge.textContent = data.status.replace(/_/g, " "); badge.className = "dictionary-word-status status-" + data.status.replace(/_/g, "-"); }
        const sel = document.getElementById("status"); if (sel && data.status) sel.value = data.status;
        if (typeof loadDictionaryWords === "function") loadDictionaryWords();
    } catch (e) {
        if (action === "publish" && /different reviewer/i.test(e.message) &&
            confirm(e.message + "\n\nOwner override? This will be recorded in History.")) {
            try {
                const data = await apiRequest(`${DICTIONARY_API}/${currentWordId}/transition`,
                    { method: "POST", body: JSON.stringify({ action, override: true }) });
                if (msg) msg.textContent = data.message;
                const sel = document.getElementById("status"); if (sel) sel.value = "published";
                const badge = document.getElementById("workflowBadge"); if (badge) badge.textContent = "published";
                if (typeof loadDictionaryWords === "function") loadDictionaryWords();
                return;
            } catch (e2) { if (msg) msg.textContent = e2.message; return; }
        }
        if (msg) msg.textContent = e.message;
    }
}
document.addEventListener("DOMContentLoaded", () => {
    const bind = (id, action) => { const el = document.getElementById(id); if (el) el.onclick = () => workflowTransition(action); };
    bind("submitReview", "submit"); bind("publishWord", "publish"); bind("returnDraft", "return_to_draft");
});
