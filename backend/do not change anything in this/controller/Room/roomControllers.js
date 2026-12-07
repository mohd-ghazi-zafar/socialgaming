// controller/roomController.js
const crypto = require("crypto");
const {
    createRoom,
    getAllRooms,
    updateRoom,
    deleteRoom,
    addRoomMembers,
    removeRoomMembers,
    getMyRooms
} = require("../../module/Room/roomModule");

// Helper: Generate Unique Room ID (e.g., ROOM-482910)
const generateRoomUid = () => {
    const randomDigits = crypto.randomInt(100000, 999999);
    return `ROOM-${randomDigits}`;
};

// // Helper: Map JWT role ('user' / 'admin' or 'members' / 'special_members') to valid DB room_role
// const getRoomRoleFromJwt = (user) => {
//     const allowedRoles = ["members", "special_members"];
//     const jwtRole = user?.room_role || user?.role;
//     if (allowedRoles.includes(jwtRole)) {
//         return jwtRole;
//     }
//     return jwtRole === "admin" ? "special_members" : "members";
// };


// =====================================================
// 1. CREATE ROOM
// POST /api/rooms
// =====================================================
const addRoom = async (req, res) => {
    try {
        req.body.room_uid = req.body.room_uid || generateRoomUid();
        req.body.user_id = req.user.id;
        req.body.room_role = req.user.role

        return await createRoom(req, res);
    } catch (err) {
        console.error("addRoom error:", err.message);
        return res.status(500).json({
            success: false,
            message: "Server error",
            error: err.message
        });
    }
};


// =====================================================
// 2. GET ALL ROOMS
// GET /api/rooms
// =====================================================
const viewAllRooms = async (req, res) => {
    try {
        return await getAllRooms(req, res);
    } catch (err) {
        console.error("viewAllRooms error:", err.message);
        return res.status(500).json({
            success: false,
            message: "Server error",
            error: err.message
        });
    }
};


// =====================================================
// 3. UPDATE ROOM
// PUT /api/rooms/:room_uid
// =====================================================
const editRoom = async (req, res) => {
    try {
        if (req.body.room_role !== undefined) {
           req.body.room_role = req.user.role;
        }

        return await updateRoom(req, res);
    } catch (err) {
        console.error("editRoom error:", err.message);
        return res.status(500).json({
            success: false,
            message: "Server error",
            error: err.message
        });
    }
};


// =====================================================
// 4. DELETE ROOM
// DELETE /api/rooms/:room_uid
// =====================================================
const removeRoom = async (req, res) => {
    try {
        return await deleteRoom(req, res);
    } catch (err) {
        console.error("removeRoom error:", err.message);
        return res.status(500).json({
            success: false,
            message: "Server error",
            error: err.message
        });
    }
};


// =====================================================
// 5. ADD ROOM MEMBER
// POST /api/rooms/:room_uid/members
// =====================================================
const addMember = async (req, res) => {
    try {
        req.body.user_id = req.body.user_id ?? req.user.id;
        return await addRoomMembers(req, res);
    } catch (err) {
        console.error("addMember error:", err.message);
        return res.status(500).json({
            success: false,
            message: "Server error",
            error: err.message
        });
    }
};


// =====================================================
// 6. REMOVE ROOM MEMBER
// DELETE /api/rooms/:room_uid/members
// =====================================================
const removeMember = async (req, res) => {
    try {
        req.body.user_id = req.body.user_id ?? req.params.userId ?? req.user.id;
        return await removeRoomMembers(req, res);
    } catch (err) {
        console.error("removeMember error:", err.message);
        return res.status(500).json({
            success: false,
            message: "Server error",
            error: err.message
        });
    }
};


// =====================================================
// 7. GET MY ROOMS (FROM JWT USER ID)
// GET /api/rooms/my-rooms
// =====================================================
const viewMyRooms = async (req, res) => {
    try {
        req.params.user_id = req.params.user_id || req.user.id;
        return await getMyRooms(req, res);
    } catch (err) {
        console.error("viewMyRooms error:", err.message);
        return res.status(500).json({
            success: false,
            message: "Server error",
            error: err.message
        });
    }
};


module.exports = {
    addRoom,
    viewAllRooms,
    editRoom,
    removeRoom,
    addMember,
    removeMember,
    viewMyRooms
};