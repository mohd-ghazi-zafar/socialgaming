const express = require("express");
const {
    submitReport,
    viewMyReports
} = require("../controller/UserProfile/reportController");
const { verifyToken } = require("../middleware/jwtauthication");

const router = express.Router();

// =====================================================
// USER ROUTES
// =====================================================

// SUBMIT A REPORT AGAINST A USER
router.post("/report/:userId", verifyToken, submitReport);

// VIEW REPORTS SUBMITTED BY LOGGED-IN USER
router.get("/report/my-reports", verifyToken, viewMyReports);




module.exports = router;