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
    commentOnMoment,
    viewMomentComments,
    removeMomentComment,
    removeMoment
} = require("../controller/momentController");

const uploadMoment = require("../middleware/uploadsmoment");
const { verifyToken } = require("../middleware/jwtauthication");

// Post a new moment (form-data key: "images" for multiple files up to 5, "caption" for text)
// router.post("/moments", verifyToken, uploadMoment.array("images", 6), postMoment);

// changes by kashigffff

router.post(
    "/moments",
    verifyToken,
    uploadMoment.fields([
        { name: "images", maxCount: 6 },
        { name: "image", maxCount: 6 },
        { name: "media", maxCount: 6 }
    ]),
    postMoment
);


// changes by kashif 



// Get all moments feed
router.get("/moments", verifyToken, viewAllMoments);

// Get moments of a specific user
router.get("/moments/user/:userId", verifyToken, viewUserMoments);

// Delete a comment (owner or admin)
router.delete("/moments/comments/:commentId", verifyToken, removeMomentComment);

// Get single moment by ID
router.get("/moments/:momentId", verifyToken, viewMomentById);

// React to a moment (toggle / switch)
router.post("/moments/:momentId/react", verifyToken, reactToMoment);

// View all reactions on a moment
router.get("/moments/:momentId/reactions", verifyToken, viewMomentReactions);

// Add a comment on a moment
router.post("/moments/:momentId/comments", verifyToken, commentOnMoment);

// View all comments on a moment
router.get("/moments/:momentId/comments", verifyToken, viewMomentComments);

// Delete a moment (owner or admin)
router.delete("/moments/:momentId", verifyToken, removeMoment);

module.exports = router;