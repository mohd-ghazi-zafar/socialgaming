// controller/userprofileController.js
const {
    upsertUserDetails,
    getFullUserDetails,
    updateUserDetailsByUserId,
    deleteUserDetailsByUserId
} = require("../module/userprofileModule");

// =====================================================
// 1. ADD USER DETAILS (USER ONLY, INSERT ONCE)
// POST /api/user-details
// =====================================================
const addUserDetails = async (req, res) => {
    try {
        if (req.user.role !== "user") {
            return res.status(403).json({
                message: "Only regular users can add user details"
            });
        }

        const userId = req.user.id;
        const {
            primary_address,
            primary_landmark,
            primary_city,
            primary_state,
            primary_pincode,
            primary_contact_no,
            secondary_address = null,
            secondary_landmark = null,
            secondary_city = null,
            secondary_state = null,
            secondary_pincode = null,
            secondary_contact_no = null
        } = req.body;

        if (
            !primary_address ||
            !primary_landmark ||
            !primary_city ||
            !primary_state ||
            !primary_pincode ||
            !primary_contact_no
        ) {
            return res.status(400).json({
                message: "All primary address fields (address, landmark, city, state, pincode, contact_no) are required"
            });
        }

        const result = await upsertUserDetails(
            userId,
            primary_address.trim(),
            primary_landmark.trim(),
            primary_city.trim(),
            primary_state.trim(),
            String(primary_pincode).trim(),
            String(primary_contact_no).trim(),
            secondary_address ? secondary_address.trim() : null,
            secondary_landmark ? secondary_landmark.trim() : null,
            secondary_city ? secondary_city.trim() : null,
            secondary_state ? secondary_state.trim() : null,
            secondary_pincode ? String(secondary_pincode).trim() : null,
            secondary_contact_no ? String(secondary_contact_no).trim() : null
        );

        if (!result.allowed) {
            return res.status(403).json({ message: result.message });
        }

        if (result.exists) {
            return res.status(409).json({ message: result.message });
        }

        return res.status(201).json({
            message: "User details saved successfully",
            details: result.details
        });
    } catch (err) {
        console.error("addUserDetails error:", err.message);
        return res.status(500).json({
            message: "Server error",
            error: err.message
        });
    }
};

// =====================================================
// 2. GET MY USER DETAILS (USER ONLY)
// GET /api/user-details/me
// =====================================================
const viewMyUserDetails = async (req, res) => {
    try {
        if (req.user.role !== "user") {
            return res.status(403).json({
                message: "Only regular users can access user details"
            });
        }

        const details = await getFullUserDetails(req.user.id);

        if (!details) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        return res.status(200).json({
            message: "User details fetched successfully",
            details
        });
    } catch (err) {
        console.error("viewMyUserDetails error:", err.message);
        return res.status(500).json({
            message: "Server error",
            error: err.message
        });
    }
};

// =====================================================
// 3. UPDATE MY USER DETAILS (USER ONLY)
// PUT /api/user-details/me
// =====================================================
const editMyUserDetails = async (req, res) => {
    try {
        if (req.user.role !== "user") {
            return res.status(403).json({
                message: "Only regular users can update user details"
            });
        }

        const userId = req.user.id;
        const {
            primary_address,
            primary_landmark,
            primary_city,
            primary_state,
            primary_pincode,
            primary_contact_no,
            secondary_address = null,
            secondary_landmark = null,
            secondary_city = null,
            secondary_state = null,
            secondary_pincode = null,
            secondary_contact_no = null
        } = req.body;

        if (
            !primary_address ||
            !primary_landmark ||
            !primary_city ||
            !primary_state ||
            !primary_pincode ||
            !primary_contact_no
        ) {
            return res.status(400).json({
                message: "All primary address fields (address, landmark, city, state, pincode, contact_no) are required"
            });
        }

        const updated = await updateUserDetailsByUserId(
            userId,
            primary_address.trim(),
            primary_landmark.trim(),
            primary_city.trim(),
            primary_state.trim(),
            String(primary_pincode).trim(),
            String(primary_contact_no).trim(),
            secondary_address ? secondary_address.trim() : null,
            secondary_landmark ? secondary_landmark.trim() : null,
            secondary_city ? secondary_city.trim() : null,
            secondary_state ? secondary_state.trim() : null,
            secondary_pincode ? String(secondary_pincode).trim() : null,
            secondary_contact_no ? String(secondary_contact_no).trim() : null
        );

        if (!updated) {
            return res.status(404).json({
                message: "User details not found. Please create them first."
            });
        }

        return res.status(200).json({
            message: "User details updated successfully",
            details: updated
        });
    } catch (err) {
        console.error("editMyUserDetails error:", err.message);
        return res.status(500).json({
            message: "Server error",
            error: err.message
        });
    }
};

// =====================================================
// 4. DELETE MY USER DETAILS (USER ONLY)
// DELETE /api/user-details/me
// =====================================================
const removeMyUserDetails = async (req, res) => {
    try {
        if (req.user.role !== "user") {
            return res.status(403).json({
                message: "Only regular users can delete user details"
            });
        }

        const deleted = await deleteUserDetailsByUserId(req.user.id);

        if (!deleted) {
            return res.status(404).json({
                message: "User details not found"
            });
        }

        return res.status(200).json({
            message: "User details deleted successfully",
            details: deleted
        });
    } catch (err) {
        console.error("removeMyUserDetails error:", err.message);
        return res.status(500).json({
            message: "Server error",
            error: err.message
        });
    }
};

module.exports = {
    addUserDetails,
    viewMyUserDetails,
    editMyUserDetails,
    removeMyUserDetails
};