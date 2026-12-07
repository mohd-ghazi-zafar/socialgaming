// routes/momentRoutes.js
const express = require("express");
const router = express.Router();

const {
    postMoment,
    viewAllMoments,
    viewUserMoments,
    viewMomentById,
    reactToMoment,
    viewMomentReactions,
    removeMoment
} = require("../controller/momentController");

const uploadMoment = require("../middleware/uploadsmoment");
const { verifyToken } = require("../middleware/jwtauthication");

// Post a new moment (form-data key: "image" for file, "caption" for text)
router.post("/moments", verifyToken, uploadMoment.single("image"), postMoment);

// Get all moments feed
router.get("/moments", verifyToken, viewAllMoments);

// Get moments of a specific user
router.get("/moments/user/:userId", verifyToken, viewUserMoments);

// Get single moment by ID
router.get("/moments/:momentId", verifyToken, viewMomentById);

// React to a moment (toggle / switch)
router.post("/moments/:momentId/react", verifyToken, reactToMoment);

// View all reactions on a moment
router.get("/moments/:momentId/reactions", verifyToken, viewMomentReactions);

// Delete a moment (owner or admin)
router.delete("/moments/:momentId", verifyToken, removeMoment);

module.exports = router;