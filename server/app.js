// ==========================================
// Rohingya Language Centre
// Main Express Application
// ==========================================

console.log("APP.JS LOADED");

const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const morgan = require("morgan");
const cookieParser = require("cookie-parser");
const dotenv = require("dotenv");
const path = require("path");

const dictionaryRoutes =
    require("./routes/dictionary.routes");

const adminDictionaryRoutes =
    require("./admin/dictionary.routes");

const adminRoutes =
    require("./admin/admin.routes");

const authRoutes =
    require("./auth/auth.routes");

const accountRoutes =
    require("./account/account.routes");

dotenv.config();

const app = express();


// ==========================================
// Security
// ==========================================

app.use(helmet());


// ==========================================
// CORS
// ==========================================

app.use(cors());


// ==========================================
// Body Parser
// ==========================================

app.use(express.json({ limit: "6mb" }));

app.use(
    express.urlencoded({
        extended: true
    })
);


// ==========================================
// Cookies
// ==========================================

app.use(cookieParser());


// ==========================================
// Logger
// ==========================================

app.use(morgan("dev"));


// ==========================================
// API Routes
// ==========================================

// Versioned API (master plan Part 8). Legacy /api paths remain
// as aliases during the transition.
app.use(
    "/api/v1/auth",
    authRoutes
);

app.use(
    "/api/v1/account",
    accountRoutes
);

app.use(
    "/api/v1/dictionary",
    dictionaryRoutes
);

app.use(
    "/api/v1/admin/dictionary",
    adminDictionaryRoutes
);

app.use(
    "/api/v1/admin",
    adminRoutes
);

app.use(
    "/api/auth",
    authRoutes
);

app.use(
    "/api/dictionary",
    dictionaryRoutes
);

app.use(
    "/api/admin/dictionary",
    adminDictionaryRoutes
);

app.use(
    "/api/admin",
    adminRoutes
);


// ==========================================
// Public Frontend
// ==========================================

app.use(
    express.static(
        path.join(
            __dirname,
            "../client"
        )
    )
);


// Logo still lives in the legacy data folder until binary
// assets move to client/image/ (see PR notes).
app.use(
    "/image",
    express.static(
        path.join(
            __dirname,
            "../data/client/image"
        )
    )
);


// ==========================================
// Private RLCMS Frontend
// ==========================================

app.use(
    "/admin",
    express.static(
        path.join(
            __dirname,
            "../admin"
        )
    )
);


// ==========================================
// Backend Test Route
// ==========================================

app.get(
    ["/api", "/api/v1"],
    (req, res) => {

        res.json({
            success: true,
            project:
                "Rohingya Language Centre",
            version: "1.0",
            message:
                "Backend Server Running Successfully"
        });

    }
);


// ==========================================
// Default Page
// ==========================================

app.get(
    "/",
    (req, res) => {

        res.sendFile(
            path.join(
                __dirname,
                "../client/index.html"
            )
        );

    }
);


// ==========================================

module.exports = app;