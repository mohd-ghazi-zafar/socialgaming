// routes/userprofileRoutes.js
const express = require("express");
const router = express.Router();

const {
    addUserDetails,
    viewMyUserDetails,
    editMyUserDetails,
    removeMyUserDetails
} = require("../controller/userprofileController");

const { verifyToken, authorizeRoles } = require("../middleware/jwtauthication");

// =====================================================
// USER DETAILS ROUTES (USER ROLE ONLY)
// =====================================================

// ADD USER DETAILS (INSERT ONCE)
router.post("/user-details", verifyToken, authorizeRoles("user"), addUserDetails);

// GET MY USER DETAILS
router.get("/user-details/me", verifyToken, authorizeRoles("user"), viewMyUserDetails);

// UPDATE MY USER DETAILS
router.put("/user-details/me", verifyToken, authorizeRoles("user"), editMyUserDetails);

// DELETE MY USER DETAILS
router.delete("/user-details/me", verifyToken, authorizeRoles("user"), removeMyUserDetails);

module.exports = router;