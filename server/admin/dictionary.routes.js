// ==========================================
// Rohingya Language Centre
// Dictionary Admin Routes
// ==========================================

const express = require("express");

const router = express.Router();

const dictionaryController =
    require("./dictionary.controller");

const relationshipsController =
    require("./relationships.controller");

const {
    authenticate,
    authorize
} = require("../auth/auth.middleware");


// ==========================================
// Dictionary Admin Authentication
// ==========================================

router.use(authenticate);


// ==========================================
// Get All Dictionary Words
// ==========================================

router.get(
    "/words",
    dictionaryController.getAllWords
);


// ==========================================
// Create New Dictionary Word
// ==========================================

router.post(
    "/add",
    authorize(
        "owner",
        "super_admin",
        "dictionary_manager",
        "dictionary_editor"
    ),
    dictionaryController.addDictionary
);


// ==========================================
// Get One Dictionary Word
// ==========================================

router.get(
    "/:wordId",
    dictionaryController.getWord
);


// ==========================================
// Update Existing Dictionary Word
// ==========================================

router.put(
    "/:wordId",
    authorize(
        "owner",
        "super_admin",
        "dictionary_manager",
        "dictionary_editor"
    ),
    dictionaryController.updateDictionary
);


// ==========================================
// Get Meanings By Dictionary Word ID
// ==========================================

router.get(
    "/:wordId/meanings",
    dictionaryController.getMeanings
);


// ==========================================
// Add Meaning to Existing Dictionary Word
// ==========================================

router.post(
    "/:wordId/meanings",
    authorize(
        "owner",
        "super_admin",
        "dictionary_manager",
        "dictionary_editor",
        "translator"
    ),
    dictionaryController.addMeaning
);


router.put(
    "/:wordId/meanings/:meaningId",
    authorize("owner","super_admin","dictionary_manager","dictionary_editor","translator"),
    dictionaryController.updateMeaning
);

// ==========================================
// Get Relationships By Dictionary Word ID
// ==========================================

router.get(
    "/:wordId/relationships",
    relationshipsController.getRelationships
);


// ==========================================
// Add Relationship To Existing Dictionary Word
// ==========================================

router.post(
    "/:wordId/relationships",
    authorize(
        "owner",
        "super_admin",
        "dictionary_manager",
        "dictionary_editor"
    ),
    relationshipsController.addRelationship
);


// ==========================================
// Delete Relationship
// ==========================================

router.delete(
    "/:wordId/relationships/:type/:relationshipId",
    authorize(
        "owner",
        "super_admin",
        "dictionary_manager",
        "dictionary_editor"
    ),
    relationshipsController.deleteRelationship
);


// ==========================================
// Export
// ==========================================

module.exports = router;