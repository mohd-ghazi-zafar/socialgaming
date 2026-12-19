const {
    createReport,
    hasPendingReport,
    getMyReports,
    getAllReports,
    getReportById,
    updateReportStatus,
    updateUserBanStatus,
    isUserBanned,
    getUserReportCount,
    deleteReport
} = require("../../module/UserProfile/reportModule");


// =====================================================
// 1. SUBMIT A REPORT
// POST /api/report/:userId
// =====================================================
const submitReport = async (req, res) => {
    try {
        const reporterId = req.user.id;
        const reportedUserId = req.params.userId;
        const { reason, description } = req.body;

        if (reporterId == reportedUserId) {
            return res.status(400).json({
                message: "You cannot report yourself"
            });
        }

        if (!reason || reason.trim() === "") {
            return res.status(400).json({
                message: "Report reason is required"
            });
        }

        // Check if user already has a pending report against this user
        const alreadyReported = await hasPendingReport(reporterId, reportedUserId);
        if (alreadyReported) {
            return res.status(400).json({
                message: "You already have a pending report against this user"
            });
        }

        const result = await createReport(
            reporterId,
            reportedUserId,
            reason.trim(),
            description ? description.trim() : null
        );

        const totalReports = await getUserReportCount(reportedUserId);

        return res.status(201).json({
            message: "Report submitted successfully",
            totalReportsAgainstUser: totalReports,
            data: result
        });

    } catch (err) {
        console.error("submitReport error:", err.message);

        if (err.code === "23503") {
            return res.status(404).json({
                message: "Reported user not found"
            });
        }

        return res.status(500).json({
            message: "Server error",
            error: err.message
        });
    }
};


// =====================================================
// 2. GET MY SUBMITTED REPORTS
// GET /api/report/my-reports
// =====================================================
const viewMyReports = async (req, res) => {
    try {
        const reporterId = req.user.id;

        const reports = await getMyReports(reporterId);

        return res.status(200).json({
            message: "Your reports fetched successfully",
            count: reports.length,
            reports
        });

    } catch (err) {
        console.error("viewMyReports error:", err.message);
        return res.status(500).json({
            message: "Server error",
            error: err.message
        });
    }
};


// =====================================================
// 3. GET ALL REPORTS (ADMIN) - INCLUDES COUNT & BAN STATUS
// GET /api/report/all?status=pending
// =====================================================
const viewAllReports = async (req, res) => {
    try {
        const { status } = req.query;

        const validStatuses = ["pending", "reviewed", "resolved", "dismissed"];
        if (status && !validStatuses.includes(status)) {
            return res.status(400).json({
                message: "Invalid status filter. Use: pending, reviewed, resolved, or dismissed"
            });
        }

        const reports = await getAllReports(status || null);

        return res.status(200).json({
            message: "All reports fetched successfully",
            count: reports.length,
            reports
        });

    } catch (err) {
        console.error("viewAllReports error:", err.message);
        return res.status(500).json({
            message: "Server error",
            error: err.message
        });
    }
};


// =====================================================
// 4. GET SINGLE REPORT BY ID (ADMIN)
// GET /api/report/:reportId
// =====================================================
const viewReportById = async (req, res) => {
    try {
        const reportId = req.params.reportId;

        const report = await getReportById(reportId);

        if (!report) {
            return res.status(404).json({
                message: "Report not found"
            });
        }

        return res.status(200).json({
            message: "Report fetched successfully",
            data: report
        });

    } catch (err) {
        console.error("viewReportById error:", err.message);
        return res.status(500).json({
            message: "Server error",
            error: err.message
        });
    }
};


// =====================================================
// 5. UPDATE REPORT STATUS & OPTIONAL BAN FIELD (ADMIN)
// PUT /api/report/status/:reportId
// =====================================================
const changeReportStatus = async (req, res) => {
    try {
        const reportId = req.params.reportId;
        const { status, is_banned } = req.body;

        const validStatuses = ["pending", "reviewed", "resolved", "dismissed"];
        if (!status || !validStatuses.includes(status)) {
            return res.status(400).json({
                message: "Valid status is required (pending, reviewed, resolved, dismissed)"
            });
        }

        if (is_banned !== undefined && typeof is_banned !== "boolean") {
            return res.status(400).json({
                message: "is_banned must be a boolean (true or false)"
            });
        }

        const result = await updateReportStatus(
            reportId,
            status,
            is_banned !== undefined ? is_banned : null
        );

        if (!result) {
            return res.status(404).json({
                message: "Report not found"
            });
        }

        const totalReports = await getUserReportCount(result.reported_user_id);

        return res.status(200).json({
            message: "Report updated successfully",
            totalReportsAgainstUser: totalReports,
            data: result
        });

    } catch (err) {
        console.error("changeReportStatus error:", err.message);
        return res.status(500).json({
            message: "Server error",
            error: err.message
        });
    }
};


// =====================================================
// 6. BAN OR UNBAN A REPORTED USER (ADMIN)
// PUT /api/report/ban/:userId
// =====================================================
const toggleUserBan = async (req, res) => {
    try {
        const reportedUserId = req.params.userId;
        const { is_banned } = req.body;

        if (typeof is_banned !== "boolean") {
            return res.status(400).json({
                message: "is_banned field is required and must be a boolean (true or false)"
            });
        }

        const updatedReports = await updateUserBanStatus(reportedUserId, is_banned);

        if (!updatedReports || updatedReports.length === 0) {
            return res.status(404).json({
                message: "No reports found for this user"
            });
        }

        const totalReports = await getUserReportCount(reportedUserId);

        return res.status(200).json({
            message: is_banned ? "User banned successfully" : "User unbanned successfully",
            reportedUserId,
            isBanned: is_banned,
            totalReportsAgainstUser: totalReports,
            updatedReports
        });

    } catch (err) {
        console.error("toggleUserBan error:", err.message);
        return res.status(500).json({
            message: "Server error",
            error: err.message
        });
    }
};


// =====================================================
// 7. CHECK USER BAN STATUS & REPORT COUNT
// GET /api/report/user-status/:userId
// =====================================================
const checkUserBanAndReports = async (req, res) => {
    try {
        const reportedUserId = req.params.userId;

        const [banned, count] = await Promise.all([
            isUserBanned(reportedUserId),
            getUserReportCount(reportedUserId)
        ]);

        return res.status(200).json({
            message: "User report & ban status fetched successfully",
            reportedUserId,
            isBanned: banned,
            reportCount: count
        });

    } catch (err) {
        console.error("checkUserBanAndReports error:", err.message);
        return res.status(500).json({
            message: "Server error",
            error: err.message
        });
    }
};


// =====================================================
// 8. DELETE A REPORT (ADMIN)
// DELETE /api/report/:reportId
// =====================================================
const removeReport = async (req, res) => {
    try {
        const reportId = req.params.reportId;

        const result = await deleteReport(reportId);

        if (!result) {
            return res.status(404).json({
                message: "Report not found"
            });
        }

        return res.status(200).json({
            message: "Report deleted successfully",
            data: result
        });

    } catch (err) {
        console.error("removeReport error:", err.message);
        return res.status(500).json({
            message: "Server error",
            error: err.message
        });
    }
};


module.exports = {
    submitReport,
    viewMyReports,
    viewAllReports,
    viewReportById,
    changeReportStatus,
    toggleUserBan,
    checkUserBanAndReports,
    removeReport
};