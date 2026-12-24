// routes/Bank/bankRoutes.js
const express = require("express");
const router = express.Router();

const {
    addBankEntry,
    viewAgentCreatedCoins,
} = require("../controller/createcoinController");

const { verifyToken } = require("../../middleware/jwtauthication");

// Mounted at /api/bank
router.post("/create/coin", verifyToken, addBankEntry);
router.get("/agent/my-coins", verifyToken, viewAgentCreatedCoins);


module.exports = router;