// routes/AdminTeamRoutes.js
const express = require("express");
const router = express.Router();

const {
    adminSignup,
    adminLogin,
    getAdminProfile,
    teamSignup,
    teamLogin,
    approveOrRejectTeamMember,
    viewAllTeamMembers,
    getMyTeamProfile,
    removeTeamMember
} = require("../controller/signupAdminTeamController");

const uploadProfile = require("../middleware/uploadporfile");
const { verifyToken, authorizeRoles } = require("../middleware/jwtauthication");

// =====================================================
// ADMIN AUTH ROUTES (SIMPLE SIGNUP & LOGIN - NO OTP)
// =====================================================
router.post("/admin/signup", adminSignup);
router.post("/admin/login", adminLogin);
router.get("/admin/me", verifyToken, authorizeRoles("admin"), getAdminProfile);

// =====================================================
// TEAM MANAGEMENT ROUTES (AGENT, SUPPORT, MANAGEMENT)
// =====================================================
// Team signup with profile image (form-data key: "profile")
router.post("/team/signup", uploadProfile.single("profile"), teamSignup);

// Team login (only works after admin approves)
router.post("/team/login", teamLogin);

// Logged-in team member profile
router.get(
    "/team/me",
    verifyToken,
    authorizeRoles("agent", "support", "management"),
    getMyTeamProfile
);

// =====================================================
// ADMIN MANAGEMENT OF TEAM MEMBERS
// =====================================================
// View all team members (?role=agent&approval_status=pending)
router.get("/admin/team", verifyToken, authorizeRoles("admin"), viewAllTeamMembers);

// Approve or reject team member (Body: { "status": "approved" } or { "status": "rejected", "rejection_reason": "..." })
router.put("/admin/team/approval/:id", verifyToken, authorizeRoles("admin"), approveOrRejectTeamMember);

// Delete team member
router.delete("/admin/team/:id", verifyToken, authorizeRoles("admin"), removeTeamMember);

module.exports = router;