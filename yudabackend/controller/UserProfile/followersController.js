// const {
//     followUser,
//     unfollowUser,
//     isFollowing,
//     getFollowers,
//     getFollowing,
//     getFollowersCount,
//     getFollowingCount,
//     getFollowStats
// } = require("../../module/UserProfile/followersModule");


// // =====================================================
// // 1. FOLLOW A USER
// // POST /api/follow/:userId
// // =====================================================
// const follow = async (req, res) => {
//     try {
//         const followerId = req.user.id;
//         const followingId = req.params.userId;

//         if (followerId == followingId) {
//             return res.status(400).json({
//                 message: "You cannot follow yourself"
//             });
//         }

//         const alreadyFollowing = await isFollowing(followerId, followingId);

//         if (alreadyFollowing) {
//             return res.status(400).json({
//                 message: "You are already following this user"
//             });
//         }

//         const result = await followUser(followerId, followingId);

//         return res.status(201).json({
//             message: "User followed successfully",
//             data: result
//         });

//     } catch (err) {
//         console.error("follow error:", err.message);

//         if (err.code === "23505") {
//             return res.status(400).json({
//                 message: "You are already following this user"
//             });
//         }

//         return res.status(500).json({
//             message: "Server error",
//             error: err.message
//         });
//     }
// };


// // =====================================================
// // 2. UNFOLLOW A USER
// // DELETE /api/follow/:userId
// // =====================================================
// const unfollow = async (req, res) => {
//     try {
//         const followerId = req.user.id;
//         const followingId = req.params.userId;

//         const result = await unfollowUser(followerId, followingId);

//         if (!result) {
//             return res.status(404).json({
//                 message: "You are not following this user"
//             });
//         }

//         return res.status(200).json({
//             message: "User unfollowed successfully",
//             data: result
//         });

//     } catch (err) {
//         console.error("unfollow error:", err.message);
//         return res.status(500).json({
//             message: "Server error",
//             error: err.message
//         });
//     }
// };


// // =====================================================
// // 3. GET FOLLOWERS OF A USER
// // GET /api/follow/followers/:userId
// // =====================================================
// const viewFollowers = async (req, res) => {
//     try {
//         const userId = req.params.userId;

//         const followers = await getFollowers(userId);

//         return res.status(200).json({
//             message: "Followers fetched successfully",
//             count: followers.length,
//             followers
//         });

//     } catch (err) {
//         console.error("viewFollowers error:", err.message);
//         return res.status(500).json({
//             message: "Server error",
//             error: err.message
//         });
//     }
// };


// // =====================================================
// // 4. GET FOLLOWING LIST OF A USER
// // GET /api/follow/following/:userId
// // =====================================================
// const viewFollowing = async (req, res) => {
//     try {
//         const userId = req.params.userId;

//         const following = await getFollowing(userId);

//         return res.status(200).json({
//             message: "Following list fetched successfully",
//             count: following.length,
//             following
//         });

//     } catch (err) {
//         console.error("viewFollowing error:", err.message);
//         return res.status(500).json({
//             message: "Server error",
//             error: err.message
//         });
//     }
// };


// // =====================================================
// // 5. GET FOLLOW STATS (Followers + Following count)
// // GET /api/follow/stats/:userId
// // =====================================================
// const viewFollowStats = async (req, res) => {
//     try {
//         const userId = req.params.userId;

//         const stats = await getFollowStats(userId);

//         return res.status(200).json({
//             message: "Follow stats fetched successfully",
//             stats
//         });

//     } catch (err) {
//         console.error("viewFollowStats error:", err.message);
//         return res.status(500).json({
//             message: "Server error",
//             error: err.message
//         });
//     }
// };


// // =====================================================
// // 6. CHECK IF CURRENT USER IS FOLLOWING SOMEONE
// // GET /api/follow/check/:userId
// // =====================================================
// const checkFollowStatus = async (req, res) => {
//     try {
//         const followerId = req.user.id;
//         const followingId = req.params.userId;

//         const status = await isFollowing(followerId, followingId);

//         return res.status(200).json({
//             message: "Follow status fetched successfully",
//             isFollowing: status
//         });

//     } catch (err) {
//         console.error("checkFollowStatus error:", err.message);
//         return res.status(500).json({
//             message: "Server error",
//             error: err.message
//         });
//     }
// };


// // =====================================================
// // 7. GET FOLLOWERS COUNT ONLY
// // GET /api/follow/followers-count/:userId
// // =====================================================
// const viewFollowersCount = async (req, res) => {
//     try {
//         const userId = req.params.userId;

//         const count = await getFollowersCount(userId);

//         return res.status(200).json({
//             message: "Followers count fetched successfully",
//             followersCount: count
//         });

//     } catch (err) {
//         console.error("viewFollowersCount error:", err.message);
//         return res.status(500).json({
//             message: "Server error",
//             error: err.message
//         });
//     }
// };


// // =====================================================
// // 8. GET FOLLOWING COUNT ONLY
// // GET /api/follow/following-count/:userId
// // =====================================================
// const viewFollowingCount = async (req, res) => {
//     try {
//         const userId = req.params.userId;

//         const count = await getFollowingCount(userId);

//         return res.status(200).json({
//             message: "Following count fetched successfully",
//             followingCount: count
//         });

//     } catch (err) {
//         console.error("viewFollowingCount error:", err.message);
//         return res.status(500).json({
//             message: "Server error",
//             error: err.message
//         });
//     }
// };


// module.exports = {
//     follow,
//     unfollow,
//     viewFollowers,
//     viewFollowing,
//     viewFollowStats,
//     checkFollowStatus,
//     viewFollowersCount,
//     viewFollowingCount
// };

const {
    sendFollowRequest,
    acceptFollowRequest,
    rejectFollowRequest,
    unfollowUser,
    getPendingRequests,
    getRequestStatus,
    isFollowing,
    getFollowers,
    getFollowing,
    getFollowersCount,
    getFollowingCount,
    getFollowStats
} = require("../../module/UserProfile/followersModule");


// =====================================================
// 1. SEND FOLLOW REQUEST
// POST /api/follow/request/:userId
// =====================================================
const sendRequest = async (req, res) => {
    try {
        const senderId = req.user.id;
        const receiverId = req.params.userId;

        if (senderId == receiverId) {
            return res.status(400).json({
                message: "You cannot send follow request to yourself"
            });
        }

        // Check if already following
        const alreadyFollowing = await isFollowing(senderId, receiverId);
        if (alreadyFollowing) {
            return res.status(400).json({
                message: "You are already following this user"
            });
        }

        // Check if request already exists
        const existingStatus = await getRequestStatus(senderId, receiverId);
        if (existingStatus === "pending") {
            return res.status(400).json({
                message: "Follow request already sent"
            });
        }
        if (existingStatus === "accepted") {
            return res.status(400).json({
                message: "You are already following this user"
            });
        }

        const result = await sendFollowRequest(senderId, receiverId);

        return res.status(201).json({
            message: "Follow request sent successfully",
            data: result
        });

    } catch (err) {
        console.error("sendRequest error:", err.message);

        if (err.code === "23505") {
            return res.status(400).json({
                message: "Follow request already sent"
            });
        }

        return res.status(500).json({
            message: "Server error",
            error: err.message
        });
    }
};


// =====================================================
// 2. ACCEPT FOLLOW REQUEST
// PUT /api/follow/accept/:requestId
// =====================================================
const acceptRequest = async (req, res) => {
    try {
        const receiverId = req.user.id;
        const requestId = req.params.requestId;

        const result = await acceptFollowRequest(requestId, receiverId);

        if (!result) {
            return res.status(404).json({
                message: "Follow request not found or already handled"
            });
        }

        return res.status(200).json({
            message: "Follow request accepted successfully",
            data: result
        });

    } catch (err) {
        console.error("acceptRequest error:", err.message);
        return res.status(500).json({
            message: "Server error",
            error: err.message
        });
    }
};


// =====================================================
// 3. REJECT FOLLOW REQUEST
// PUT /api/follow/reject/:requestId
// =====================================================
const rejectRequest = async (req, res) => {
    try {
        const receiverId = req.user.id;
        const requestId = req.params.requestId;

        const result = await rejectFollowRequest(requestId, receiverId);

        if (!result) {
            return res.status(404).json({
                message: "Follow request not found or already handled"
            });
        }

        return res.status(200).json({
            message: "Follow request rejected successfully",
            data: result
        });

    } catch (err) {
        console.error("rejectRequest error:", err.message);
        return res.status(500).json({
            message: "Server error",
            error: err.message
        });
    }
};


// =====================================================
// 4. UNFOLLOW USER
// DELETE /api/follow/:userId
// =====================================================
const unfollow = async (req, res) => {
    try {
        const followerId = req.user.id;
        const followingId = req.params.userId;

        const result = await unfollowUser(followerId, followingId);

        if (!result) {
            return res.status(404).json({
                message: "You are not following this user"
            });
        }

        return res.status(200).json({
            message: "Unfollowed successfully",
            data: result
        });

    } catch (err) {
        console.error("unfollow error:", err.message);
        return res.status(500).json({
            message: "Server error",
            error: err.message
        });
    }
};


// =====================================================
// 5. GET PENDING FOLLOW REQUESTS
// GET /api/follow/requests
// =====================================================
const viewPendingRequests = async (req, res) => {
    try {
        const userId = req.user.id;

        const requests = await getPendingRequests(userId);

        return res.status(200).json({
            message: "Pending follow requests fetched successfully",
            count: requests.length,
            requests
        });

    } catch (err) {
        console.error("viewPendingRequests error:", err.message);
        return res.status(500).json({
            message: "Server error",
            error: err.message
        });
    }
};


// =====================================================
// 6. GET FOLLOWERS LIST
// GET /api/follow/followers/:userId
// =====================================================
const viewFollowers = async (req, res) => {
    try {
        const userId = req.user.id;

        const followers = await getFollowers(userId);

        return res.status(200).json({
            message: "Followers fetched successfully",
            count: followers.length,
            followers
        });

    } catch (err) {
        console.error("viewFollowers error:", err.message);
        return res.status(500).json({
            message: "Server error",
            error: err.message
        });
    }
};


// =====================================================
// 7. GET FOLLOWING LIST
// GET /api/follow/following/:userId
// =====================================================
const viewFollowing = async (req, res) => {
    try {
        const userId = req.user.id;

        const following = await getFollowing(userId);

        return res.status(200).json({
            message: "Following list fetched successfully",
            count: following.length,
            following
        });

    } catch (err) {
        console.error("viewFollowing error:", err.message);
        return res.status(500).json({
            message: "Server error",
            error: err.message
        });
    }
};


// =====================================================
// 8. GET FOLLOW STATS
// GET /api/follow/stats/:userId
// =====================================================
const viewFollowStats = async (req, res) => {
    try {
        const userId = req.user.id;

        const stats = await getFollowStats(userId);

        return res.status(200).json({
            message: "Follow stats fetched successfully",
            stats
        });

    } catch (err) {
        console.error("viewFollowStats error:", err.message);
        return res.status(500).json({
            message: "Server error",
            error: err.message
        });
    }
};


// =====================================================
// 9. GET FOLLOWERS COUNT
// GET /api/follow/followers-count/:userId
// =====================================================
const viewFollowersCount = async (req, res) => {
    try {
        const userId = req.user.id;

        const count = await getFollowersCount(userId);

        return res.status(200).json({
            message: "Followers count fetched successfully",
            followersCount: count
        });

    } catch (err) {
        console.error("viewFollowersCount error:", err.message);
        return res.status(500).json({
            message: "Server error",
            error: err.message
        });
    }
};


// =====================================================
// 10. GET FOLLOWING COUNT
// GET /api/follow/following-count/:userId
// =====================================================
const viewFollowingCount = async (req, res) => {
    try {
        const userId = req.user.id;

        const count = await getFollowingCount(userId);

        return res.status(200).json({
            message: "Following count fetched successfully",
            followingCount: count
        });

    } catch (err) {
        console.error("viewFollowingCount error:", err.message);
        return res.status(500).json({
            message: "Server error",
            error: err.message
        });
    }
};


// // =====================================================
// // 11. CHECK FOLLOW / REQUEST STATUS
// // GET /api/follow/status/:userId
// // =====================================================
// const checkStatus = async (req, res) => {
//     try {
//         const currentUserId = req.user.id;
//         const targetUserId = req.params.userId;

//         const following = await isFollowing(currentUserId, targetUserId);
//         const requestStatus = await getRequestStatus(currentUserId, targetUserId);

//         return res.status(200).json({
//             message: "Status fetched successfully",
//             isFollowing: following,
//             requestStatus: requestStatus   // pending / accepted / rejected / null
//         });

//     } catch (err) {
//         console.error("checkStatus error:", err.message);
//         return res.status(500).json({
//             message: "Server error",
//             error: err.message
//         });
//     }
// };


module.exports = {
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
};