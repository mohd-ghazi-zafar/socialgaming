// module/roomModule.js
const pool = require("../../config/connection");

// =====================================================
// CREATE ROOMS TABLE
// =====================================================
(async () => {
  try {
    await pool.query(`
           CREATE TABLE IF NOT EXISTS rooms (
    id SERIAL PRIMARY KEY,

    room_uid VARCHAR(50) UNIQUE NOT NULL,

    user_id INT NOT NULL,

    room_name VARCHAR(150) NOT NULL,

    room_role VARCHAR(50) DEFAULT 'members'
        CHECK (room_role IN ('members', 'special_members')),

    room_level INT DEFAULT 1,

    members TEXT[] DEFAULT '{}',

    is_active BOOLEAN DEFAULT TRUE,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE
);
        `);

    console.log("Rooms table ready");
  } catch (err) {
    console.error("Error creating rooms table:", err.message);
  }
})();

// ======================================
// 1. CREATE ROOM
// ======================================

const createRoom = async (req, res) => {
  try {
    const { room_uid, user_id, room_name, room_role, room_level } = req.body;

    if (!room_uid || !user_id || !room_name) {
      return res.status(400).json({
        success: false,
        message: "room_uid, user_id and room_name are required",
      });
    }

    const result = await pool.query(
      `INSERT INTO rooms
            (room_uid, user_id, room_name, room_role, room_level)
            VALUES ($1, $2, $3, $4, $5)
            RETURNING *`,
      [room_uid, user_id, room_name, room_role || "members", room_level ?? 1],
    );

    return res.status(201).json({
      success: true,
      message: "Room created successfully",
      data: result.rows[0],
    });
  } catch (error) {
    console.error("Create Room Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create room",
      error: error.message,
    });
  }
};

// ======================================
// 2. GET ALL ROOMS
// ======================================

const getAllRooms = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT *
             FROM rooms
             ORDER BY created_at DESC`,
    );

    return res.status(200).json({
      success: true,
      message: "Rooms fetched successfully",
      data: result.rows,
    });
  } catch (error) {
    console.error("Get All Rooms Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch rooms",
      error: error.message,
    });
  }
};

// ======================================
// 3. UPDATE ROOM
// ======================================

const updateRoom = async (req, res) => {
  try {
    const { room_uid } = req.params;

    const { room_name, room_role, room_level, is_active } = req.body;

    const result = await pool.query(
      `UPDATE rooms
             SET
                room_name = COALESCE($1, room_name),
                room_role = COALESCE($2, room_role),
                room_level = COALESCE($3, room_level),
                is_active = COALESCE($4, is_active),
                updated_at = CURRENT_TIMESTAMP
             WHERE room_uid = $5
             RETURNING *`,
      [room_name, room_role, room_level, is_active, room_uid],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Room not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Room updated successfully",
      data: result.rows[0],
    });
  } catch (error) {
    console.error("Update Room Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update room",
      error: error.message,
    });
  }
};

// ======================================
// 4. DELETE ROOM
// ======================================

const deleteRoom = async (req, res) => {
  try {
    const { room_uid } = req.params;

    const result = await pool.query(
      `DELETE FROM rooms
             WHERE room_uid = $1
             RETURNING *`,
      [room_uid],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Room not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Room deleted successfully",
      data: result.rows[0],
    });
  } catch (error) {
    console.error("Delete Room Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete room",
      error: error.message,
    });
  }
};

// ======================================
// 5. ADD ROOM MEMBERS
// ======================================

const addRoomMembers = async (req, res) => {
  try {
    const { room_uid } = req.params;
    const { user_id } = req.body;

    if (user_id === undefined || user_id === null) {
      return res.status(400).json({
        success: false,
        message: "user_id is required",
      });
    }

    const result = await pool.query(
      `UPDATE rooms
             SET
                members = CASE
                    WHEN NOT ($2 = ANY(members))
                    THEN array_append(members, $2)
                    ELSE members
                END,
                updated_at = CURRENT_TIMESTAMP
             WHERE room_uid = $1
             RETURNING *`,
      [room_uid, String(user_id)],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Room not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Member added successfully",
      data: result.rows[0],
    });
  } catch (error) {
    console.error("Add Room Member Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to add member",
      error: error.message,
    });
  }
};

// ======================================
// 6. REMOVE ROOM MEMBERS
// ======================================

const removeRoomMembers = async (req, res) => {
  try {
    const { room_uid } = req.params;
    const { user_id } = req.body;

    if (user_id === undefined || user_id === null) {
      return res.status(400).json({
        success: false,
        message: "user_id is required",
      });
    }

    const result = await pool.query(
      `UPDATE rooms
             SET
                members = array_remove(members, $2),
                updated_at = CURRENT_TIMESTAMP
             WHERE room_uid = $1
             RETURNING *`,
      [room_uid, String(user_id)],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Room not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Member removed successfully",
      data: result.rows[0],
    });
  } catch (error) {
    console.error("Remove Room Member Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to remove member",
      error: error.message,
    });
  }
};

// ======================================
// 7. GET MY ROOMS
// ======================================

const getMyRooms = async (req, res) => {
  try {
    const { user_id } = req.params;

    const result = await pool.query(
      `SELECT *
             FROM rooms
             WHERE user_id = $1
             ORDER BY created_at DESC`,
      [user_id],
    );

    return res.status(200).json({
      success: true,
      message: "My rooms fetched successfully",
      total: result.rows.length,
      data: result.rows,
    });
  } catch (error) {
    console.error("Get My Rooms Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch my rooms",
      error: error.message,
    });
  }
};

// ======================================
// EXPORT ALL FUNCTIONS
// ======================================

module.exports = {
  createRoom,
  getAllRooms,
  updateRoom,
  deleteRoom,
  addRoomMembers,
  removeRoomMembers,
  getMyRooms,
};
