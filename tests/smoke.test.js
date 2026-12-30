// Smoke tests: the app boots and serves public pages without a database.
// Dictionary search itself requires MySQL credentials in .env and is
// covered separately once a test database exists.
const { test, before, after } = require("node:test");
const assert = require("node:assert");

const app = require("../server/app");

let server;
let base;

before(async () => {
    server = app.listen(0);
    await new Promise((resolve) => server.once("listening", resolve));
    base = `http://127.0.0.1:${server.address().port}`;
});

after(() => server.close());

test("health check responds on /api and /api/v1", async () => {
    for (const path of ["/api", "/api/v1"]) {
        const res = await fetch(base + path);
        assert.strictEqual(res.status, 200);
        const body = await res.json();
        assert.strictEqual(body.success, true);
        assert.strictEqual(body.project, "Rohingya Language Centre");
    }
});

test("home and dictionary pages are served", async () => {
    for (const path of ["/", "/dictionary.html", "/admin/login.html"]) {
        const res = await fetch(base + path);
        assert.strictEqual(res.status, 200, path);
        const text = await res.text();
        assert.match(text, /Rohingya|RLCMS/);
    }
});

test("admin dictionary API requires authentication", async () => {
    const res = await fetch(base + "/api/v1/admin/dictionary/words");
    assert.strictEqual(res.status, 401);
});

test("lexicon import option and source credit are removed", async () => {
    for (const path of [
        "/about.html",
        "/admin/dashboard.html",
        "/admin/dictionary.html",
        "/admin/settings.html"
    ]) {
        const res = await fetch(base + path);
        assert.strictEqual(res.status, 200, path);
        const text = await res.text();
        assert.doesNotMatch(text, /Lexicon Import|lexicon\.html/i, path);
        assert.doesNotMatch(text, /RohingyaLanguage\.org/i, path);
    }

    const lexiconPage = await fetch(base + "/admin/lexicon.html");
    assert.strictEqual(lexiconPage.status, 404);
});

test("admin login is a proper team sign-in page", async () => {
    const res = await fetch(base + "/admin/login.html");
    assert.strictEqual(res.status, 200);
    const page = await res.text();
    assert.match(page, /Team sign in/);
    assert.match(page, /Email address/);
    assert.match(page, /id="togglePassword"/);
    assert.match(page, /id="rememberMe"/);
    assert.match(page, /id="loginMessage"/);
    assert.match(page, /class="login-button"/);
    assert.match(page, /Forgot your password\?/);
    assert.match(page, /Learner account/);

    const css = await (await fetch(base + "/admin/admin.css")).text();
    assert.match(css, /\.login-box\s*\{/);
    assert.match(css, /\.login-button\s*\{/);
});

test("admin dashboard has a professional layout", async () => {
    const res = await fetch(base + "/admin/dashboard.html");
    assert.strictEqual(res.status, 200);
    const page = await res.text();
    assert.match(page, /class="sidebar-brand"/);
    assert.match(page, /class="dashboard-hero"/);
    assert.match(page, /id="dashboardWelcome"/);
    assert.match(page, /class="dashboard-stats"/);
    assert.match(page, /Add Dictionary Word/);
    assert.match(page, /Recent Dictionary Words/);
    assert.doesNotMatch(page, /Lexicon Import/);

    const css = await (await fetch(base + "/admin/admin.css")).text();
    assert.match(css, /\.dashboard-stats\s*\{/);
    assert.match(css, /\.stat-card\s*\{/);
    assert.match(css, /\.dashboard-action\s*\{/);
    assert.match(css, /\.recent-word-item\s*\{/);
});

test("dictionary editor has a professional layout", async () => {
    const res = await fetch(base + "/admin/dictionary.html");
    assert.strictEqual(res.status, 200);
    const page = await res.text();
    assert.match(page, /class="sidebar-brand"/);
    assert.match(page, /class="editor-hero"/);
    assert.match(page, /class="new-word-button"/);
    assert.match(page, /id="dictionaryWordCount"/);
    assert.match(page, /One word can have more than one part of speech/);
    assert.match(page, /value="noun"/);
    assert.match(page, /value="verb"/);
    assert.match(page, /value="adjective"/);
    assert.doesNotMatch(page, /Lexicon Import/);

    const css = await (await fetch(base + "/admin/admin.css")).text();
    assert.match(css, /\.new-word-button\s*\{/);
    assert.match(css, /\.dictionary-word-item\s*\{/);
    assert.match(css, /\.part-of-speech-pill\s*\{/);
});

test("dictionary audio uses Rohingya human and Kokoro English voices", async () => {
    const page = await (await fetch(base + "/admin/dictionary.html")).text();
    assert.match(page, /Rohingya — human native speaker/);
    assert.match(page, /value="english_uk">English UK — Kokoro AI Emma/);
    assert.match(page, /value="english_us">English US — Kokoro AI Heart/);
    assert.match(page, /id="audioVoiceHelp"/);

    const adminJs = await (await fetch(base + "/admin/admin.js")).text();
    assert.match(adminJs, /Emma \(British\)/);
    assert.match(adminJs, /Heart \(American\)/);

    const publicJs = await (await fetch(base + "/script.js")).text();
    assert.match(publicJs, /audio_uk_path/);
    assert.match(publicJs, /audio_us_path/);
    assert.match(publicJs, /British English — Kokoro AI Emma/);
    assert.match(publicJs, /American English — Kokoro AI Heart/);
    assert.match(publicJs, /Rohingya — human native speaker/);
});


test("audio upload expands legacy language enum for UK and US voices", () => {
    const fs = require("node:fs");
    const path = require("node:path");
    const controller = fs.readFileSync(
        path.join(__dirname, "../server/models/audio-columns.js"), "utf8");
    assert.match(controller, /english_uk/);
    assert.match(controller, /english_us/);
    assert.match(controller, /ALTER TABLE audio MODIFY language/);
});

test("definition and example audio are supported without Rohingya definition field", async () => {
    const fs = require("node:fs"); const path = require("node:path");
    const admin = fs.readFileSync(path.join(__dirname, "../admin/dictionary.html"), "utf8");
    const client = fs.readFileSync(path.join(__dirname, "../client/script.js"), "utf8");
    assert.match(admin, /Definition audio/); assert.match(admin, /Example audio/);
    assert.doesNotMatch(admin, /id="hanifiWord"/); assert.doesNotMatch(admin, /id="latinWord"/); assert.match(admin, /Rohingya Meaning \(Latin\)/);
    assert.doesNotMatch(client, /Definition audio:/); assert.doesNotMatch(client, /Example audio:/);
    assert.match(client, /Play Rohingya/); assert.match(client, /Rohingya meaning:/); assert.doesNotMatch(client, /Rohingya meaning \(Latin\)/);
});

test("recorded audio data URL with codec parameter is accepted", () => { const media = require("fs").readFileSync("server/admin/media.controller.js", "utf8"); assert.match(media, /\(\?:;\[\^,\]\*\)\?;base64/); });
test("dictionary page has first-letter search hint and Hanifi font support", async () => {
    const page = await (await fetch(base + "/dictionary.html")).text();
    assert.match(page, /type the first letter or first letters/);
    assert.doesNotMatch(page, /id="browseLetters"/);

    const css = await (await fetch(base + "/style.css")).text();
    assert.match(css, /Noto\+Sans\+Hanifi\+Rohingya/);
    assert.match(css, /\[lang="rhg"\]/);
    assert.doesNotMatch(page + css, /oxford|cambridge|merriam/i);
});

test("browse rejects a non-letter before touching the database", async () => {
    const res = await fetch(base + "/api/v1/dictionary/browse/9");
    assert.strictEqual(res.status, 400);
    const body = await res.json();
    assert.strictEqual(body.success, false);
});

test("draft media preview tokens are signed and expire", () => {
    process.env.JWT_SECRET = "test-preview-secret";
    const media = require("../server/admin/media.controller");
    const token = media.makePreviewToken("audio", 42, Date.now() + 60_000);
    assert.strictEqual(media.hasValidPreviewToken("audio", 42, token), true);
    assert.strictEqual(media.hasValidPreviewToken("audio", 43, token), false);
    assert.strictEqual(media.hasValidPreviewToken("image", 42, token), false);

    const expired = media.makePreviewToken("audio", 42, Date.now() - 1_000);
    assert.strictEqual(media.hasValidPreviewToken("audio", 42, expired), false);
});

test("meaning update saves and reloads example sentences", () => {
    const fs = require("fs");
    const model = fs.readFileSync("server/admin/meaning.model.js", "utf8");
    const controller = fs.readFileSync("server/admin/dictionary.controller.js", "utf8");
    const admin = fs.readFileSync("admin/admin.js", "utf8");
    assert.match(model, /AS english_example/);
    assert.match(model, /UPDATE examples SET english_example/);
    assert.match(controller, /examples: Array\.isArray\(examples\)/);
    assert.match(admin, /enEx\.value = meaning\.english_example/);
});

test("bulk draft import creates serial drafts without Rohingya meaning", () => {
    const fs = require("fs");
    const controller = fs.readFileSync("server/admin/dictionary.controller.js", "utf8");
    const routes = fs.readFileSync("server/admin/dictionary.routes.js", "utf8");
    const admin = fs.readFileSync("admin/admin.js", "utf8");
    assert.match(controller, /bulkCreateDrafts/);
    assert.match(controller, /status:"draft"/);
    assert.match(routes, /bulk-drafts/);
    assert.match(admin, /bulkImportDrafts/);
});

test("bulk English audio upload matches files to words", () => {
    const fs = require("fs");
    const admin = fs.readFileSync("admin/admin.js", "utf8");
    const page = fs.readFileSync("admin/dictionary.html", "utf8");
    assert.match(admin, /bulkUploadAudio/);
    assert.match(page, /bulkAudioFiles/);
});

test("privacy and terms pages exist and are linked", () => {
    const fs = require("fs");
    assert.match(fs.readFileSync("client/privacy.html","utf8"), /do not sell your personal data/i);
    assert.match(fs.readFileSync("client/terms.html","utf8"), /No wholesale copying/);
    assert.match(fs.readFileSync("client/index.html","utf8"), /privacy\.html/);
    assert.match(fs.readFileSync("client/sitemap.xml","utf8"), /terms\.html/);
});

test("admin dictionary export is owner/super_admin only and excludes blobs", () => {
    const fs = require("fs");
    const routes = fs.readFileSync("server/admin/admin.routes.js","utf8");
    const controller = fs.readFileSync("server/admin/admin.controller.js","utf8");
    assert.match(routes, /router\.get\("\/export", managers/);
    assert.match(controller, /exportDictionary/);
    assert.doesNotMatch(controller.split("exportDictionary")[1], /SELECT[^"]*file_data/);
    assert.match(fs.readFileSync("admin/settings.html","utf8"), /exportButton/);
});

test("review workflow enforces different publisher with owner override", () => {
    const fs = require("fs");
    const c = fs.readFileSync("server/admin/dictionary.controller.js","utf8");
    const r = fs.readFileSync("server/admin/dictionary.routes.js","utf8");
    assert.match(c, /transitionWord/);
    assert.match(c, /same_reviewer|different reviewer/);
    assert.match(c, /published_owner_override/);
    assert.match(c, /status !== existingWord\.status/);
    assert.match(r, /transition/);
    assert.match(fs.readFileSync("admin/dictionary.html","utf8"), /submitReview/);
});

test("staff TOTP two-factor works and gates login", () => {
    const { totpCode, verifyTotp } = require("../server/auth/totp");
    // RFC 6238 test secret "12345678901234567890" at T=59s -> 287082
    assert.equal(totpCode("GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ", 59000), "287082");
    assert.equal(verifyTotp("GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ", "287082", 59000), true);
    assert.equal(verifyTotp("GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ", "000000", 59000), false);
    const fs = require("fs");
    assert.match(fs.readFileSync("server/auth/auth.controller.js","utf8"), /totp_required/);
    assert.match(fs.readFileSync("admin/security.html","utf8"), /twoFactorSetup/);
    assert.match(fs.readFileSync("admin/login.html","utf8"), /totpCode/);
});

test("public site settings and meaning delete are wired", () => {
    const fs = require("fs");
    assert.match(fs.readFileSync("server/routes/dictionary.routes.js","utf8"), /site-settings/);
    assert.match(fs.readFileSync("client/script.js","utf8"), /announcement-banner/);
    assert.match(fs.readFileSync("client/contact.html","utf8"), /data-contact-email/);
    assert.match(fs.readFileSync("server/admin/dictionary.controller.js","utf8"), /deleteMeaning/);
    assert.match(fs.readFileSync("server/admin/dictionary.routes.js","utf8"), /router\.delete\(\s*"\/:wordId\/meanings\/:meaningId"/);
    assert.match(fs.readFileSync("admin/admin.js","utf8"), /Click again to confirm delete/);
});
