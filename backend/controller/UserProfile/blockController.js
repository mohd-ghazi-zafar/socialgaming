const {
    blockUser,
    unblockUser,
    isBlocked,
    getBlockedUsers,
    getBlockedCount
} = require("../../module/UserProfile/blockModule");


// =====================================================
// 1. BLOCK A USER
// POST /api/block/:userId
// =====================================================
const block = async (req, res) => {
    try {
        const blockerId = req.user.id;
        const blockedId = req.params.userId;

        if (blockerId == blockedId) {
            return res.status(400).json({
                message: "You cannot block yourself"
            });
        }

        // Check if already blocked
        const alreadyBlocked = await isBlocked(blockerId, blockedId);
        if (alreadyBlocked) {
            return res.status(400).json({
                message: "User is already blocked"
            });
        }

        const result = await blockUser(blockerId, blockedId);

        return res.status(201).json({
            message: "User blocked successfully",
            data: result
        });

    } catch (err) {
        console.error("block error:", err.message);

        if (err.code === "23505") {
            return res.status(400).json({
                message: "User is already blocked"
            });
        }

        if (err.code === "23503") {
            return res.status(404).json({
                message: "User not found"
            });
        }

        return res.status(500).json({
            message: "Server error",
            error: err.message
        });
    }
};


// =====================================================
// 2. UNBLOCK A USER
// DELETE /api/block/:userId
// =====================================================
const unblock = async (req, res) => {
    try {
        const blockerId = req.user.id;
        const blockedId = req.params.userId;

        const result = await unblockUser(blockerId, blockedId);

        if (!result) {
            return res.status(404).json({
                message: "User is not blocked"
            });
        }

        return res.status(200).json({
            message: "User unblocked successfully",
            data: result
        });

    } catch (err) {
        console.error("unblock error:", err.message);
        return res.status(500).json({
            message: "Server error",
            error: err.message
        });
    }
};


// =====================================================
// 3. CHECK IF USER IS BLOCKED
// GET /api/block/status/:userId
// =====================================================
const checkBlockStatus = async (req, res) => {
    try {
        const blockerId = req.user.id;
        const blockedId = req.params.userId;

        const blocked = await isBlocked(blockerId, blockedId);

        return res.status(200).json({
            message: "Block status fetched successfully",
            isBlocked: blocked
        });

    } catch (err) {
        console.error("checkBlockStatus error:", err.message);
        return res.status(500).json({
            message: "Server error",
            error: err.message
        });
    }
};


// =====================================================
// 4. GET LIST OF BLOCKED USERS
// GET /api/block/list
// =====================================================
const viewBlockedUsers = async (req, res) => {
    try {
        const blockerId = req.user.id;

        const blockedUsers = await getBlockedUsers(blockerId);

        return res.status(200).json({
            message: "Blocked users fetched successfully",
            count: blockedUsers.length,
            blockedUsers
        });

    } catch (err) {
        console.error("viewBlockedUsers error:", err.message);
        return res.status(500).json({
            message: "Server error",
            error: err.message
        });
    }
};


// =====================================================
// 5. GET BLOCKED COUNT
// GET /api/block/count
// =====================================================
const viewBlockedCount = async (req, res) => {
    try {
        const blockerId = req.user.id;

        const count = await getBlockedCount(blockerId);

        return res.status(200).json({
            message: "Blocked count fetched successfully",
            blockedCount: count
        });

    } catch (err) {
        console.error("viewBlockedCount error:", err.message);
        return res.status(500).json({
            message: "Server error",
            error: err.message
        });
    }
};


module.exports = {
    block,
    unblock,
    checkBlockStatus,
    viewBlockedUsers,
    viewBlockedCount
};