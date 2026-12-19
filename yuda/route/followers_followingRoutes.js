// const express = require("express");
// const router = express.Router();

// const {
//     follow,
//     unfollow,
//     viewFollowers,
//     viewFollowing,
//     viewFollowStats,
//     checkFollowStatus,
//     viewFollowersCount,
//     viewFollowingCount
// } = require("../controller/UserProfile/followersController");

// // Note: Add your authentication middleware here
// // const { protect } = require("../middleware/auth");

// // =====================================================
// // FOLLOW ROUTES
// // =====================================================

// // Follow a user
// // POST /api/follow/:userId
// router.post("/:userId", follow);

// // Unfollow a user
// // DELETE /api/follow/:userId
// router.delete("/:userId", unfollow);

// // Get followers list of a user
// // GET /api/follow/followers/:userId
// router.get("/followers/:userId", viewFollowers);

// // Get following list of a user
// // GET /api/follow/following/:userId
// router.get("/following/:userId", viewFollowing);

// // Get both followers + following count
// // GET /api/follow/stats/:userId
// router.get("/stats/:userId", viewFollowStats);

// // Get only followers count
// // GET /api/follow/followers-count/:userId
// router.get("/followers-count/:userId", viewFollowersCount);

// // Get only following count
// // GET /api/follow/following-count/:userId
// router.get("/following-count/:userId", viewFollowingCount);

// // Check if current user is following someone
// // GET /api/follow/check/:userId
// router.get("/check/:userId", checkFollowStatus);


// module.exports = router;



const express = require("express");
const router = express.Router();

const {
    sendRequest,
    acceptRequest,
    rejectRequest,
    unfollow,
    viewPendingRequests,
    viewFollowers,
    viewFollowing,
    viewFollowStats,
    viewFollowersCount,
    viewFollowingCount,
    // checkStatus
} = require("../controller/UserProfile/followersController");


const { verifyToken } = require("../middleware/jwtauthication");

// Note: Add your authentication middleware here
// const { protect } = require("../middleware/auth");

// =====================================================
// FOLLOW REQUEST ROUTES
// =====================================================

// Send follow request
// POST /api/follow/request/:userId
router.post("/request/:userId",verifyToken, sendRequest);

// Accept follow request
// PUT /api/follow/accept/:requestId
router.put("/accept/:requestId",verifyToken, acceptRequest);

// Reject follow request
// PUT /api/follow/reject/:requestId
router.delete("/reject/:requestId",verifyToken, rejectRequest);

// Unfollow user
// DELETE /api/follow/:userId
router.delete("/:userId",verifyToken, unfollow);

// Get pending follow requests (received by logged-in user)
// GET /api/follow/requests
router.get("/requests", verifyToken,viewPendingRequests);

// Get followers list
// GET /api/follow/followers/:userId
router.get("/followers/my", verifyToken,viewFollowers);

// Get following list
// GET /api/follow/following/:userId
router.get("/following/my", verifyToken,viewFollowing);

// Get follow stats (followers + following count)
// GET /api/follow/stats/:userId
router.get("/stats/combine",verifyToken, viewFollowStats);

// Get only followers count
// GET /api/follow/followers-count/:userId
router.get("/followers-count/my", verifyToken,viewFollowersCount);

// Get only following count
// GET /api/follow/following-count/:userId
router.get("/following-count/my", verifyToken,viewFollowingCount);

// // Check follow / request status
// // GET /api/follow/status/:userId
// router.get("/status/:userId", verifyToken, checkStatus);


module.exports = router;