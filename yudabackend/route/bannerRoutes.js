// routes/BannerRoutes.js
const express = require("express");
const router = express.Router();

const {
    viewAllBanners,
    viewBannerById
} = require("../controller/bannerController");

const { verifyToken } = require("../middleware/jwtauthication");


// =====================================================
// BANNER ROUTES (/api/banners)
// =====================================================

// Public / Logged-in User Routes (supports ?position=home_top&is_active=true)
router.get("/all-banners", verifyToken, viewAllBanners);
router.get("/per-banner/:id", verifyToken, viewBannerById);



module.exports = router;