const express = require("express");
const router = express.Router();

const {
    block,
    unblock,
    checkBlockStatus,
    viewBlockedUsers,
    viewBlockedCount
} = require("../controller/UserProfile/blockController");

const { verifyToken } = require("../middleware/jwtauthication");


// =====================================================
// BLOCK ROUTES (/api/block)
// =====================================================
router.get("/list", verifyToken, viewBlockedUsers);              // GET    /api/block/list
router.get("/count", verifyToken, viewBlockedCount);             // GET    /api/block/count
router.get("/status/:userId", verifyToken, checkBlockStatus);    // GET    /api/block/status/:userId
router.post("/:userId", verifyToken, block);                     // POST   /api/block/:userId
router.delete("/:userId", verifyToken, unblock);                 // DELETE /api/block/:userId

module.exports = router;