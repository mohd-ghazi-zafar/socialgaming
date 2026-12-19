// // controller/momentController.js
// const {
//     createMoment,
//     getAllMoments,
//     getUserMoments,
//     getMomentById,
//     toggleMomentReaction,
//     getMomentReactions,
//     deleteMoment
// } = require("../module/momentModule");

// const ALLOWED_REACTIONS = ["like", "love", "haha", "wow", "fire", "sad"];

// // =====================================================
// // 1. POST A NEW MOMENT
// // POST /api/moments
// // =====================================================
// const postMoment = async (req, res) => {
//     try {
//         const userId = req.user.id;
//         const { caption } = req.body;

//         if (!req.file) {
//             return res.status(400).json({
//                 message: "Moment image is required"
//             });
//         }

//         const baseUrl = `${req.protocol}://${req.get("host")}`;
//         const imageUrl = `${baseUrl}/uploads/moments/${req.file.filename}`;

//         const moment = await createMoment(userId, caption, imageUrl);

//         const io = req.app.get("io");
//         if (io) {
//             io.emit("moment_created", moment);
//         }

//         return res.status(201).json({
//             message: "Moment posted successfully",
//             moment
//         });
//     } catch (err) {
//         console.error("postMoment error:", err.message);
//         return res.status(500).json({
//             message: "Server error",
//             error: err.message
//         });
//     }
// };

// // =====================================================
// // 2. GET ALL MOMENTS FEED
// // GET /api/moments?limit=20&offset=0
// // =====================================================
// const viewAllMoments = async (req, res) => {
//     try {
//         const currentUserId = req.user.id;
//         const limit = parseInt(req.query.limit, 10) || 20;
//         const offset = parseInt(req.query.offset, 10) || 0;

//         const moments = await getAllMoments(currentUserId, limit, offset);

//         return res.status(200).json({
//             message: "Moments fetched successfully",
//             count: moments.length,
//             moments
//         });
//     } catch (err) {
//         console.error("viewAllMoments error:", err.message);
//         return res.status(500).json({
//             message: "Server error",
//             error: err.message
//         });
//     }
// };

// // =====================================================
// // 3. GET MOMENTS OF A SPECIFIC USER
// // GET /api/moments/user/:userId
// // =====================================================
// const viewUserMoments = async (req, res) => {
//     try {
//         const targetUserId = req.params.userId;
//         const currentUserId = req.user.id;

//         const moments = await getUserMoments(targetUserId, currentUserId);

//         return res.status(200).json({
//             message: "User moments fetched successfully",
//             count: moments.length,
//             moments
//         });
//     } catch (err) {
//         console.error("viewUserMoments error:", err.message);
//         return res.status(500).json({
//             message: "Server error",
//             error: err.message
//         });
//     }
// };

// // =====================================================
// // 4. GET SINGLE MOMENT BY ID
// // GET /api/moments/:momentId
// // =====================================================
// const viewMomentById = async (req, res) => {
//     try {
//         const momentId = req.params.momentId;
//         const currentUserId = req.user.id;

//         const moment = await getMomentById(momentId, currentUserId);

//         if (!moment) {
//             return res.status(404).json({
//                 message: "Moment not found"
//             });
//         }

//         return res.status(200).json({
//             message: "Moment fetched successfully",
//             moment
//         });
//     } catch (err) {
//         console.error("viewMomentById error:", err.message);
//         return res.status(500).json({
//             message: "Server error",
//             error: err.message
//         });
//     }
// };

// // =====================================================
// // 5. REACT TO A MOMENT (ADD / SWITCH / REMOVE)
// // POST /api/moments/:momentId/react
// // =====================================================
// const reactToMoment = async (req, res) => {
//     try {
//         const userId = req.user.id;
//         const momentId = req.params.momentId;
//         const { reaction_type } = req.body;

//         if (!reaction_type || !ALLOWED_REACTIONS.includes(reaction_type.toLowerCase())) {
//             return res.status(400).json({
//                 message: `Invalid reaction_type. Allowed: ${ALLOWED_REACTIONS.join(", ")}`
//             });
//         }

//         const result = await toggleMomentReaction(
//             momentId,
//             userId,
//             reaction_type.toLowerCase()
//         );

//         const io = req.app.get("io");
//         if (io) {
//             io.emit("moment_reaction_updated", {
//                 moment_id: Number(momentId),
//                 user_id: userId,
//                 action: result.action,
//                 reaction_type: result.action === "removed" ? null : reaction_type.toLowerCase()
//             });
//         }

//         return res.status(200).json({
//             message: `Reaction ${result.action} successfully`,
//             ...result
//         });
//     } catch (err) {
//         console.error("reactToMoment error:", err.message);

//         if (err.code === "23503") {
//             return res.status(404).json({
//                 message: "Moment not found"
//             });
//         }

//         return res.status(500).json({
//             message: "Server error",
//             error: err.message
//         });
//     }
// };

// // =====================================================
// // 6. VIEW ALL REACTIONS ON A MOMENT
// // GET /api/moments/:momentId/reactions
// // =====================================================
// const viewMomentReactions = async (req, res) => {
//     try {
//         const momentId = req.params.momentId;

//         const reactions = await getMomentReactions(momentId);

//         return res.status(200).json({
//             message: "Reactions fetched successfully",
//             count: reactions.length,
//             reactions
//         });
//     } catch (err) {
//         console.error("viewMomentReactions error:", err.message);
//         return res.status(500).json({
//             message: "Server error",
//             error: err.message
//         });
//     }
// };

// // =====================================================
// // 7. DELETE A MOMENT (OWNER OR ADMIN)
// // DELETE /api/moments/:momentId
// // =====================================================
// const removeMoment = async (req, res) => {
//     try {
//         const momentId = req.params.momentId;
//         const userId = req.user.id;
//         const isAdmin = req.user.role === "admin";

//         const deleted = await deleteMoment(momentId, userId, isAdmin);

//         if (!deleted) {
//             return res.status(404).json({
//                 message: "Moment not found or you do not have permission to delete it"
//             });
//         }

//         const io = req.app.get("io");
//         if (io) {
//             io.emit("moment_deleted", { moment_id: deleted.id });
//         }

//         return res.status(200).json({
//             message: "Moment deleted successfully",
//             moment: deleted
//         });
//     } catch (err) {
//         console.error("removeMoment error:", err.message);
//         return res.status(500).json({
//             message: "Server error",
//             error: err.message
//         });
//     }
// };

// module.exports = {
//     postMoment,
//     viewAllMoments,
//     viewUserMoments,
//     viewMomentById,
//     reactToMoment,
//     viewMomentReactions,
//     removeMoment
// };

// controller/momentController.js
const {
    createMoment,
    getAllMoments,
    getUserMoments,
    getMomentById,
    toggleMomentReaction,
    getMomentReactions,
    addMomentComment,
    getMomentComments,
    deleteMomentComment,
    deleteMoment
} = require("../module/momentModule");

const ALLOWED_REACTIONS = ["like", "love", "haha", "wow", "fire", "sad"];

// =====================================================
// 1. POST A NEW MOMENT (MULTIPLE IMAGES)
// POST /api/moments
// =====================================================
const postMoment = async (req, res) => {
    try {
        const userId = req.user.id;
        const { caption } = req.body;

        // Supports both uploadMoment.array("images", 5) and .single("image")
        // const files = req.files?.length ? req.files : req.file ? [req.file] : [];


// changes by kashif 

const files = Array.isArray(req.files)
    ? req.files
    : [
        ...(req.files?.images || []),
        ...(req.files?.image || []),
        ...(req.files?.media || [])
    ];

    // changes by kashiffffff



        if (files.length === 0) {
            return res.status(400).json({
                message: "At least one moment image is required"
            });
        }

        const baseUrl = `${req.protocol}://${req.get("host")}`;
        const imageUrls = files.map(
            (file) => `${baseUrl}/uploads/moments/${file.filename}`
        );

        const moment = await createMoment(userId, caption, imageUrls);

        const io = req.app.get("io");
        if (io) {
            io.emit("moment_created", moment);
        }

        return res.status(201).json({
            message: "Moment posted successfully",
            moment
        });
    } catch (err) {
        console.error("postMoment error:", err.message);
        return res.status(500).json({
            message: "Server error",
            error: err.message
        });
    }
};

// =====================================================
// 2. GET ALL MOMENTS FEED
// GET /api/moments?limit=20&offset=0
// =====================================================
const viewAllMoments = async (req, res) => {
    try {
        const currentUserId = req.user.id;
        const limit = parseInt(req.query.limit, 10) || 20;
        const offset = parseInt(req.query.offset, 10) || 0;

        const moments = await getAllMoments(currentUserId, limit, offset);

        return res.status(200).json({
            message: "Moments fetched successfully",
            count: moments.length,
            moments
        });
    } catch (err) {
        console.error("viewAllMoments error:", err.message);
        return res.status(500).json({
            message: "Server error",
            error: err.message
        });
    }
};

// =====================================================
// 3. GET MOMENTS OF A SPECIFIC USER
// GET /api/moments/user/:userId
// =====================================================
const viewUserMoments = async (req, res) => {
    try {
        const targetUserId = req.params.userId;
        const currentUserId = req.user.id;

        const moments = await getUserMoments(targetUserId, currentUserId);

        return res.status(200).json({
            message: "User moments fetched successfully",
            count: moments.length,
            moments
        });
    } catch (err) {
        console.error("viewUserMoments error:", err.message);
        return res.status(500).json({
            message: "Server error",
            error: err.message
        });
    }
};

// =====================================================
// 4. GET SINGLE MOMENT BY ID
// GET /api/moments/:momentId
// =====================================================
const viewMomentById = async (req, res) => {
    try {
        const momentId = req.params.momentId;
        const currentUserId = req.user.id;

        const moment = await getMomentById(momentId, currentUserId);

        if (!moment) {
            return res.status(404).json({
                message: "Moment not found"
            });
        }

        return res.status(200).json({
            message: "Moment fetched successfully",
            moment
        });
    } catch (err) {
        console.error("viewMomentById error:", err.message);
        return res.status(500).json({
            message: "Server error",
            error: err.message
        });
    }
};

// =====================================================
// 5. REACT TO A MOMENT (ADD / SWITCH / REMOVE)
// POST /api/moments/:momentId/react
// =====================================================
const reactToMoment = async (req, res) => {
    try {
        const userId = req.user.id;
        const momentId = req.params.momentId;
        const { reaction_type } = req.body;

        if (!reaction_type || !ALLOWED_REACTIONS.includes(reaction_type.toLowerCase())) {
            return res.status(400).json({
                message: `Invalid reaction_type. Allowed: ${ALLOWED_REACTIONS.join(", ")}`
            });
        }

        const result = await toggleMomentReaction(
            momentId,
            userId,
            reaction_type.toLowerCase()
        );

        const io = req.app.get("io");
        if (io) {
            io.emit("moment_reaction_updated", {
                moment_id: Number(momentId),
                user_id: userId,
                action: result.action,
                reaction_type: result.action === "removed" ? null : reaction_type.toLowerCase()
            });
        }

        return res.status(200).json({
            message: `Reaction ${result.action} successfully`,
            ...result
        });
    } catch (err) {
        console.error("reactToMoment error:", err.message);

        if (err.code === "23503") {
            return res.status(404).json({
                message: "Moment not found"
            });
        }

        return res.status(500).json({
            message: "Server error",
            error: err.message
        });
    }
};

// =====================================================
// 6. VIEW ALL REACTIONS ON A MOMENT
// GET /api/moments/:momentId/reactions
// =====================================================
const viewMomentReactions = async (req, res) => {
    try {
        const momentId = req.params.momentId;

        const reactions = await getMomentReactions(momentId);

        return res.status(200).json({
            message: "Reactions fetched successfully",
            count: reactions.length,
            reactions
        });
    } catch (err) {
        console.error("viewMomentReactions error:", err.message);
        return res.status(500).json({
            message: "Server error",
            error: err.message
        });
    }
};

// =====================================================
// 7. ADD A COMMENT ON A MOMENT
// POST /api/moments/:momentId/comments
// =====================================================
const commentOnMoment = async (req, res) => {
    try {
        const userId = req.user.id;
        const momentId = req.params.momentId;
        const { comment } = req.body;

        if (!comment || !comment.trim()) {
            return res.status(400).json({
                message: "Comment text is required"
            });
        }

        const newComment = await addMomentComment(momentId, userId, comment);

        const io = req.app.get("io");
        if (io) {
            io.emit("moment_comment_added", {
                moment_id: Number(momentId),
                comment: newComment
            });
        }

        return res.status(201).json({
            message: "Comment added successfully",
            comment: newComment
        });
    } catch (err) {
        console.error("commentOnMoment error:", err.message);

        if (err.code === "23503") {
            return res.status(404).json({
                message: "Moment not found"
            });
        }

        return res.status(500).json({
            message: "Server error",
            error: err.message
        });
    }
};

// =====================================================
// 8. VIEW ALL COMMENTS ON A MOMENT
// GET /api/moments/:momentId/comments?limit=50&offset=0
// =====================================================
const viewMomentComments = async (req, res) => {
    try {
        const momentId = req.params.momentId;
        const limit = parseInt(req.query.limit, 10) || 50;
        const offset = parseInt(req.query.offset, 10) || 0;

        const comments = await getMomentComments(momentId, limit, offset);

        return res.status(200).json({
            message: "Comments fetched successfully",
            count: comments.length,
            comments
        });
    } catch (err) {
        console.error("viewMomentComments error:", err.message);
        return res.status(500).json({
            message: "Server error",
            error: err.message
        });
    }
};

// =====================================================
// 9. DELETE A COMMENT (OWNER OR ADMIN)
// DELETE /api/moments/comments/:commentId
// =====================================================
const removeMomentComment = async (req, res) => {
    try {
        const commentId = req.params.commentId;
        const userId = req.user.id;
        const isAdmin = req.user.role === "admin";

        const deleted = await deleteMomentComment(commentId, userId, isAdmin);

        if (!deleted) {
            return res.status(404).json({
                message: "Comment not found or you do not have permission to delete it"
            });
        }

        const io = req.app.get("io");
        if (io) {
            io.emit("moment_comment_deleted", {
                moment_id: deleted.moment_id,
                comment_id: deleted.id
            });
        }

        return res.status(200).json({
            message: "Comment deleted successfully",
            comment: deleted
        });
    } catch (err) {
        console.error("removeMomentComment error:", err.message);
        return res.status(500).json({
            message: "Server error",
            error: err.message
        });
    }
};

// =====================================================
// 10. DELETE A MOMENT (OWNER OR ADMIN)
// DELETE /api/moments/:momentId
// =====================================================
const removeMoment = async (req, res) => {
    try {
        const momentId = req.params.momentId;
        const userId = req.user.id;
        const isAdmin = req.user.role === "admin";

        const deleted = await deleteMoment(momentId, userId, isAdmin);

        if (!deleted) {
            return res.status(404).json({
                message: "Moment not found or you do not have permission to delete it"
            });
        }

        const io = req.app.get("io");
        if (io) {
            io.emit("moment_deleted", { moment_id: deleted.id });
        }

        return res.status(200).json({
            message: "Moment deleted successfully",
            moment: deleted
        });
    } catch (err) {
        console.error("removeMoment error:", err.message);
        return res.status(500).json({
            message: "Server error",
            error: err.message
        });
    }
};

module.exports = {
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
};