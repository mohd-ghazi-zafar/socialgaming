// //  // module/roomModule.js
// // const pool = require("../../config/connection");

// // // =====================================================
// // // CREATE ROOMS TABLE
// // // =====================================================
// // (async () => {
// //   try {
// //     await pool.query(`
// //            CREATE TABLE IF NOT EXISTS rooms (
// //     id SERIAL PRIMARY KEY,

// //     room_uid VARCHAR(50) UNIQUE NOT NULL,

// //     user_id INT NOT NULL,

// //     room_name VARCHAR(150) NOT NULL,

// //     room_role VARCHAR(50) DEFAULT 'members'
// //         CHECK (room_role IN ('members', 'special_members')),

// //     room_level INT DEFAULT 1,

// //     members TEXT[] DEFAULT '{}',

// //     is_active BOOLEAN DEFAULT TRUE,

// //     created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

// //     updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

// //     FOREIGN KEY (user_id)
// //         REFERENCES users(id)
// //         ON DELETE CASCADE
// // );
// //         `);

// //     console.log("Rooms table ready");
// //   } catch (err) {
// //     console.error("Error creating rooms table:", err.message);
// //   }
// // })();

// // // ======================================
// // // 1. CREATE ROOM
// // // ======================================

// // const createRoom = async (req, res) => {
// //   try {
// //     const { room_uid, user_id, room_name, room_role, room_level } = req.body;

// //     if (!room_uid || !user_id || !room_name) {
// //       return res.status(400).json({
// //         success: false,
// //         message: "room_uid, user_id and room_name are required",
// //       });
// //     }

// //     const result = await pool.query(
// //       `INSERT INTO rooms
// //             (room_uid, user_id, room_name, room_role, room_level)
// //             VALUES ($1, $2, $3, $4, $5)
// //             RETURNING *`,
// //       [room_uid, user_id, room_name, room_role || "members", room_level ?? 1],
// //     );

// //     return res.status(201).json({
// //       success: true,
// //       message: "Room created successfully",
// //       data: result.rows[0],
// //     });
// //   } catch (error) {
// //     console.error("Create Room Error:", error);

// //     return res.status(500).json({
// //       success: false,
// //       message: "Failed to create room",
// //       error: error.message,
// //     });
// //   }
// // };

// // // ======================================
// // // 2. GET ALL ROOMS
// // // ======================================

// // const getAllRooms = async (req, res) => {
// //   try {
// //     const result = await pool.query(
// //       `SELECT *
// //              FROM rooms
// //              ORDER BY created_at DESC`,
// //     );

// //     return res.status(200).json({
// //       success: true,
// //       message: "Rooms fetched successfully",
// //       data: result.rows,
// //     });
// //   } catch (error) {
// //     console.error("Get All Rooms Error:", error);

// //     return res.status(500).json({
// //       success: false,
// //       message: "Failed to fetch rooms",
// //       error: error.message,
// //     });
// //   }
// // };

// // // ======================================
// // // 3. UPDATE ROOM
// // // ======================================

// // const updateRoom = async (req, res) => {
// //   try {
// //     const { room_uid } = req.params;

// //     const { room_name, room_role, room_level, is_active } = req.body;

// //     const result = await pool.query(
// //       `UPDATE rooms
// //              SET
// //                 room_name = COALESCE($1, room_name),
// //                 room_role = COALESCE($2, room_role),
// //                 room_level = COALESCE($3, room_level),
// //                 is_active = COALESCE($4, is_active),
// //                 updated_at = CURRENT_TIMESTAMP
// //              WHERE room_uid = $5
// //              RETURNING *`,
// //       [room_name, room_role, room_level, is_active, room_uid],
// //     );

// //     if (result.rows.length === 0) {
// //       return res.status(404).json({
// //         success: false,
// //         message: "Room not found",
// //       });
// //     }

// //     return res.status(200).json({
// //       success: true,
// //       message: "Room updated successfully",
// //       data: result.rows[0],
// //     });
// //   } catch (error) {
// //     console.error("Update Room Error:", error);

// //     return res.status(500).json({
// //       success: false,
// //       message: "Failed to update room",
// //       error: error.message,
// //     });
// //   }
// // };

// // // ======================================
// // // 4. DELETE ROOM
// // // ======================================

// // const deleteRoom = async (req, res) => {
// //   try {
// //     const { room_uid } = req.params;

// //     const result = await pool.query(
// //       `DELETE FROM rooms
// //              WHERE room_uid = $1
// //              RETURNING *`,
// //       [room_uid],
// //     );

// //     if (result.rows.length === 0) {
// //       return res.status(404).json({
// //         success: false,
// //         message: "Room not found",
// //       });
// //     }

// //     return res.status(200).json({
// //       success: true,
// //       message: "Room deleted successfully",
// //       data: result.rows[0],
// //     });
// //   } catch (error) {
// //     console.error("Delete Room Error:", error);

// //     return res.status(500).json({
// //       success: false,
// //       message: "Failed to delete room",
// //       error: error.message,
// //     });
// //   }
// // };

// // // ======================================
// // // 5. ADD ROOM MEMBERS
// // // ======================================

// // const addRoomMembers = async (req, res) => {
// //   try {
// //     const { room_uid } = req.params;
// //     const { user_id } = req.body;

// //     if (user_id === undefined || user_id === null) {
// //       return res.status(400).json({
// //         success: false,
// //         message: "user_id is required",
// //       });
// //     }

// //     const result = await pool.query(
// //       `UPDATE rooms
// //              SET
// //                 members = CASE
// //                     WHEN NOT ($2 = ANY(members))
// //                     THEN array_append(members, $2)
// //                     ELSE members
// //                 END,
// //                 updated_at = CURRENT_TIMESTAMP
// //              WHERE room_uid = $1
// //              RETURNING *`,
// //       [room_uid, String(user_id)],
// //     );

// //     if (result.rows.length === 0) {
// //       return res.status(404).json({
// //         success: false,
// //         message: "Room not found",
// //       });
// //     }

// //     return res.status(200).json({
// //       success: true,
// //       message: "Member added successfully",
// //       data: result.rows[0],
// //     });
// //   } catch (error) {
// //     console.error("Add Room Member Error:", error);

// //     return res.status(500).json({
// //       success: false,
// //       message: "Failed to add member",
// //       error: error.message,
// //     });
// //   }
// // };

// // // ======================================
// // // 6. REMOVE ROOM MEMBERS
// // // ======================================

// // const removeRoomMembers = async (req, res) => {
// //   try {
// //     const { room_uid } = req.params;
// //     const { user_id } = req.body;

// //     if (user_id === undefined || user_id === null) {
// //       return res.status(400).json({
// //         success: false,
// //         message: "user_id is required",
// //       });
// //     }

// //     const result = await pool.query(
// //       `UPDATE rooms
// //              SET
// //                 members = array_remove(members, $2),
// //                 updated_at = CURRENT_TIMESTAMP
// //              WHERE room_uid = $1
// //              RETURNING *`,
// //       [room_uid, String(user_id)],
// //     );

// //     if (result.rows.length === 0) {
// //       return res.status(404).json({
// //         success: false,
// //         message: "Room not found",
// //       });
// //     }

// //     return res.status(200).json({
// //       success: true,
// //       message: "Member removed successfully",
// //       data: result.rows[0],
// //     });
// //   } catch (error) {
// //     console.error("Remove Room Member Error:", error);

// //     return res.status(500).json({
// //       success: false,
// //       message: "Failed to remove member",
// //       error: error.message,
// //     });
// //   }
// // };

// // // ======================================
// // // 7. GET MY ROOMS
// // // ======================================

// // const getMyRooms = async (req, res) => {
// //   try {
// //     const { user_id } = req.params;

// //     const result = await pool.query(
// //       `SELECT *
// //              FROM rooms
// //              WHERE user_id = $1
// //              ORDER BY created_at DESC`,
// //       [user_id],
// //     );

// //     return res.status(200).json({
// //       success: true,
// //       message: "My rooms fetched successfully",
// //       total: result.rows.length,
// //       data: result.rows,
// //     });
// //   } catch (error) {
// //     console.error("Get My Rooms Error:", error);

// //     return res.status(500).json({
// //       success: false,
// //       message: "Failed to fetch my rooms",
// //       error: error.message,
// //     });
// //   }
// // };

// // // ======================================
// // // EXPORT ALL FUNCTIONS
// // // ======================================

// // module.exports = {
//   // createRoom,
//   // getAllRooms,
//   // updateRoom,
//   // deleteRoom,
//   // addRoomMembers,
//   // removeRoomMembers,
//   // getMyRooms,
// // };





//  // module/roomModule.js
// const pool = require("../../config/connection");
// const crypto = require("crypto");
// // =====================================================
// // CREATE ROOMS & ROOM_MEMBERS TABLES
// // =====================================================
// (async () => {
//   try {
//     // 1. Create rooms table
//     await pool.query(`
//       CREATE TABLE IF NOT EXISTS rooms (
//         id SERIAL PRIMARY KEY,
//         room_uid VARCHAR(50) UNIQUE NOT NULL,
//         user_id INT NOT NULL,
//         room_name VARCHAR(150) NOT NULL,
//         room_role VARCHAR(50) DEFAULT 'members'
//           CHECK (room_role IN ('members', 'special_members')),
//         room_level INT DEFAULT 1,
//         members TEXT[] DEFAULT '{}',

//         -- Seat & Mute Fields
//         total_seats INT DEFAULT 0,
//         seats INT[] DEFAULT '{}',
//         locked_seats INT[] DEFAULT '{}',
//         available_seats INT[] DEFAULT '{}',
//         muted_members TEXT[] DEFAULT '{}',
//         muted_seats INT[] DEFAULT '{}',

//         is_active BOOLEAN DEFAULT TRUE,
//         created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
//         updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

//         FOREIGN KEY (user_id)
//           REFERENCES users(id)
//           ON DELETE CASCADE
//       );
//     `);

//     // Ensure new columns exist if rooms table was already created earlier
//     await pool.query(`
//       ALTER TABLE rooms
//         ADD COLUMN IF NOT EXISTS total_seats INT DEFAULT 0,
//         ADD COLUMN IF NOT EXISTS seats INT[] DEFAULT '{}',
//         ADD COLUMN IF NOT EXISTS locked_seats INT[] DEFAULT '{}',
//         ADD COLUMN IF NOT EXISTS available_seats INT[] DEFAULT '{}',
//         ADD COLUMN IF NOT EXISTS muted_members TEXT[] DEFAULT '{}',
//         ADD COLUMN IF NOT EXISTS muted_seats INT[] DEFAULT '{}';
//     `);

//     // 2. Create room_members table
//     await pool.query(`
//       CREATE TABLE IF NOT EXISTS room_members (
//         id SERIAL PRIMARY KEY,
//         room_member_uid VARCHAR(50) UNIQUE NOT NULL,
//         room_uid VARCHAR(50) NOT NULL,
//         user_id INT NOT NULL,
//         mic_allowed BOOLEAN DEFAULT FALSE,
//         group_role VARCHAR(30) DEFAULT 'member'
//           CHECK (group_role IN ('group_leader', 'member')),
//         seat_no INT DEFAULT NULL,
//         joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
//         updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

//         UNIQUE (room_uid, user_id),

//         FOREIGN KEY (room_uid)
//           REFERENCES rooms(room_uid)
//           ON DELETE CASCADE,

//         FOREIGN KEY (user_id)
//           REFERENCES users(id)
//           ON DELETE CASCADE
//       );
//     `);

//     console.log("Rooms and room_members tables ready");
//   } catch (err) {
//     console.error("Error creating tables:", err.message);
//   }
// })();





// // =====================================================
// // HELPER: CHECK ROLE PERMISSIONS
// // =====================================================
// const getRequesterRoles = async (room_uid, requester_id) => {
//   const roomRes = await pool.query(
//     `SELECT user_id, room_role FROM rooms WHERE room_uid = $1`,
//     [room_uid]
//   );

//   if (roomRes.rows.length === 0) {
//     return { roomExists: false, isSpecialMember: false, isGroupLeader: false };
//   }

//   const room = roomRes.rows[0];
//   const isSpecialMember =
//     room.room_role === "special_members" &&
//     String(room.user_id) === String(requester_id);

//   const memberRes = await pool.query(
//     `SELECT group_role FROM room_members WHERE room_uid = $1 AND user_id = $2`,
//     [room_uid, requester_id]
//   );

//   const isGroupLeader =
//     memberRes.rows.length > 0 && memberRes.rows[0].group_role === "group_leader";

//   return { roomExists: true, isSpecialMember, isGroupLeader };
// };

// // ======================================
// // 1. CREATE ROOM
// // ======================================
// const createRoom = async (req, res) => {
//   try {
//     const {
//       room_uid,
//       user_id,
//       room_name,
//       room_role,
//       room_level,
//       total_seats = 0,
//     } = req.body;

//     if (!room_uid || !user_id || !room_name) {
//       return res.status(400).json({
//         success: false,
//         message: "room_uid, user_id and room_name are required",
//       });
//     }

//     const seatCount = Math.max(0, parseInt(total_seats, 10) || 0);
//     const seatsArray = Array.from({ length: seatCount }, (_, i) => i + 1);

//     const result = await pool.query(
//       `INSERT INTO rooms
//         (room_uid, user_id, room_name, room_role, room_level, total_seats, seats, available_seats)
//        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
//        RETURNING *`,
//       [
//         room_uid,
//         user_id,
//         room_name,
//         room_role || "members",
//         room_level ?? 1,
//         seatCount,
//         seatsArray,
//         seatsArray,
//       ]
//     );

//     return res.status(201).json({
//       success: true,
//       message: "Room created successfully",
//       data: result.rows[0],
//     });
//   } catch (error) {
//     console.error("Create Room Error:", error);
//     return res.status(500).json({
//       success: false,
//       message: "Failed to create room",
//       error: error.message,
//     });
//   }
// };

// // ======================================
// // 2. GET ALL ROOMS
// // ======================================
// const getAllRooms = async (req, res) => {
//   try {
//     const result = await pool.query(
//       `SELECT * FROM rooms ORDER BY created_at DESC`
//     );

//     return res.status(200).json({
//       success: true,
//       message: "Rooms fetched successfully",
//       data: result.rows,
//     });
//   } catch (error) {
//     console.error("Get All Rooms Error:", error);
//     return res.status(500).json({
//       success: false,
//       message: "Failed to fetch rooms",
//       error: error.message,
//     });
//   }
// };

// // ======================================
// // 3. UPDATE ROOM
// // ======================================
// const updateRoom = async (req, res) => {
//   try {
//     const { room_uid } = req.params;
//     const { room_name, room_role, room_level, is_active } = req.body;

//     const result = await pool.query(
//       `UPDATE rooms
//        SET
//          room_name = COALESCE($1, room_name),
//          room_role = COALESCE($2, room_role),
//          room_level = COALESCE($3, room_level),
//          is_active = COALESCE($4, is_active),
//          updated_at = CURRENT_TIMESTAMP
//        WHERE room_uid = $5
//        RETURNING *`,
//       [room_name, room_role, room_level, is_active, room_uid]
//     );

//     if (result.rows.length === 0) {
//       return res.status(404).json({
//         success: false,
//         message: "Room not found",
//       });
//     }

//     return res.status(200).json({
//       success: true,
//       message: "Room updated successfully",
//       data: result.rows[0],
//     });
//   } catch (error) {
//     console.error("Update Room Error:", error);
//     return res.status(500).json({
//       success: false,
//       message: "Failed to update room",
//       error: error.message,
//     });
//   }
// };

// // ======================================
// // 4. DELETE ROOM
// // ======================================
// const deleteRoom = async (req, res) => {
//   try {
//     const { room_uid } = req.params;

//     const result = await pool.query(
//       `DELETE FROM rooms WHERE room_uid = $1 RETURNING *`,
//       [room_uid]
//     );

//     if (result.rows.length === 0) {
//       return res.status(404).json({
//         success: false,
//         message: "Room not found",
//       });
//     }

//     return res.status(200).json({
//       success: true,
//       message: "Room deleted successfully",
//       data: result.rows[0],
//     });
//   } catch (error) {
//     console.error("Delete Room Error:", error);
//     return res.status(500).json({
//       success: false,
//       message: "Failed to delete room",
//       error: error.message,
//     });
//   }
// };

// // ======================================
// // 5. ADD ROOM MEMBERS
// // ======================================
// const addRoomMembers = async (req, res) => {
//   try {
//     const { room_uid } = req.params;
//     const { user_id, group_role = "member", mic_allowed = false, seat_no = null } = req.body;

//     if (user_id === undefined || user_id === null) {
//       return res.status(400).json({
//         success: false,
//         message: "user_id is required",
//       });
//     }

//     const roomResult = await pool.query(
//       `UPDATE rooms
//        SET
//          members = CASE
//            WHEN NOT ($2 = ANY(members)) THEN array_append(members, $2)
//            ELSE members
//          END,
//          updated_at = CURRENT_TIMESTAMP
//        WHERE room_uid = $1
//        RETURNING *`,
//       [room_uid, String(user_id)]
//     );

//     if (roomResult.rows.length === 0) {
//       return res.status(404).json({
//         success: false,
//         message: "Room not found",
//       });
//     }

//     const room_member_uid = `RM-${crypto.randomUUID().slice(0, 8)}`;

//     const memberResult = await pool.query(
//       `INSERT INTO room_members
//         (room_member_uid, room_uid, user_id, mic_allowed, group_role, seat_no)
//        VALUES ($1, $2, $3, $4, $5, $6)
//        ON CONFLICT (room_uid, user_id) DO NOTHING
//        RETURNING *`,
//       [room_member_uid, room_uid, user_id, mic_allowed, group_role, seat_no]
//     );

//     return res.status(200).json({
//       success: true,
//       message: "Member added successfully",
//       room: roomResult.rows[0],
//       member: memberResult.rows[0] || null,
//     });
//   } catch (error) {
//     console.error("Add Room Member Error:", error);
//     return res.status(500).json({
//       success: false,
//       message: "Failed to add member",
//       error: error.message,
//     });
//   }
// };

// // ======================================
// // 6. REMOVE ROOM MEMBERS
// // ======================================
// const removeRoomMembers = async (req, res) => {
//   try {
//     const { room_uid } = req.params;
//     const { user_id } = req.body;

//     if (user_id === undefined || user_id === null) {
//       return res.status(400).json({
//         success: false,
//         message: "user_id is required",
//       });
//     }

//     // Check if member currently holds a seat
//     const memberRes = await pool.query(
//       `DELETE FROM room_members
//        WHERE room_uid = $1 AND user_id = $2
//        RETURNING seat_no`,
//       [room_uid, user_id]
//     );

//     const freedSeat = memberRes.rows[0]?.seat_no ?? null;

//     const result = await pool.query(
//       `UPDATE rooms
//        SET
//          members = array_remove(members, $2),
//          muted_members = array_remove(muted_members, $2),
//          available_seats = CASE
//            WHEN $3::INT IS NOT NULL
//              AND NOT ($3::INT = ANY(available_seats))
//              AND NOT ($3::INT = ANY(locked_seats))
//            THEN array_append(available_seats, $3::INT)
//            ELSE available_seats
//          END,
//          updated_at = CURRENT_TIMESTAMP
//        WHERE room_uid = $1
//        RETURNING *`,
//       [room_uid, String(user_id), freedSeat]
//     );

//     if (result.rows.length === 0) {
//       return res.status(404).json({
//         success: false,
//         message: "Room not found",
//       });
//     }

//     return res.status(200).json({
//       success: true,
//       message: "Member removed successfully",
//       data: result.rows[0],
//     });
//   } catch (error) {
//     console.error("Remove Room Member Error:", error);
//     return res.status(500).json({
//       success: false,
//       message: "Failed to remove member",
//       error: error.message,
//     });
//   }
// };

// // ======================================
// // 7. GET MY ROOMS
// // ======================================
// const getMyRooms = async (req, res) => {
//   try {
//     const { user_id } = req.params;

//     const result = await pool.query(
//       `SELECT * FROM rooms WHERE user_id = $1 ORDER BY created_at DESC`,
//       [user_id]
//     );

//     return res.status(200).json({
//       success: true,
//       message: "My rooms fetched successfully",
//       total: result.rows.length,
//       data: result.rows,
//     });
//   } catch (error) {
//     console.error("Get My Rooms Error:", error);
//     return res.status(500).json({
//       success: false,
//       message: "Failed to fetch my rooms",
//       error: error.message,
//     });
//   }
// };

// // ======================================
// // 8. GET ALL AVAILABLE SEATS
// // ======================================
// const getAllAvailableSeats = async (req, res) => {
//   try {
//     const { room_uid } = req.params;

//     const result = await pool.query(
//       `SELECT room_uid, total_seats, seats, available_seats, locked_seats, muted_seats
//        FROM rooms
//        WHERE room_uid = $1`,
//       [room_uid]
//     );

//     if (result.rows.length === 0) {
//       return res.status(404).json({
//         success: false,
//         message: "Room not found",
//       });
//     }

//     return res.status(200).json({
//       success: true,
//       message: "Available seats fetched successfully",
//       data: result.rows[0],
//     });
//   } catch (error) {
//     console.error("Get Available Seats Error:", error);
//     return res.status(500).json({
//       success: false,
//       message: "Failed to fetch available seats",
//       error: error.message,
//     });
//   }
// };

// // ======================================
// // 9. ADD SEATS (ONLY special_members)
// // ======================================
// const addSeats = async (req, res) => {
//   try {
//     const { room_uid } = req.params;
//     const { requester_id, seats_to_add } = req.body;

//     if (!requester_id || !seats_to_add || seats_to_add <= 0) {
//       return res.status(400).json({
//         success: false,
//         message: "requester_id and a positive seats_to_add count are required",
//       });
//     }

//     const { roomExists, isSpecialMember } = await getRequesterRoles(
//       room_uid,
//       requester_id
//     );

//     if (!roomExists) {
//       return res.status(404).json({ success: false, message: "Room not found" });
//     }

//     if (!isSpecialMember) {
//       return res.status(403).json({
//         success: false,
//         message: "Only special_members can add seats",
//       });
//     }

//     const currentRoom = await pool.query(
//       `SELECT total_seats FROM rooms WHERE room_uid = $1`,
//       [room_uid]
//     );

//     const currentTotal = currentRoom.rows[0].total_seats || 0;
//     const count = parseInt(seats_to_add, 10);
//     const newSeats = Array.from({ length: count }, (_, i) => currentTotal + i + 1);

//     const result = await pool.query(
//       `UPDATE rooms
//        SET
//          total_seats = total_seats + $2,
//          seats = seats || $3::INT[],
//          available_seats = available_seats || $3::INT[],
//          updated_at = CURRENT_TIMESTAMP
//        WHERE room_uid = $1
//        RETURNING *`,
//       [room_uid, count, newSeats]
//     );

//     return res.status(200).json({
//       success: true,
//       message: `${count} seat(s) added successfully`,
//       data: result.rows[0],
//     });
//   } catch (error) {
//     console.error("Add Seats Error:", error);
//     return res.status(500).json({
//       success: false,
//       message: "Failed to add seats",
//       error: error.message,
//     });
//   }
// };

// // ======================================
// // 10. LOCK SEAT (ONLY group_leader)
// // ======================================
// const lockSeat = async (req, res) => {
//   try {
//     const { room_uid } = req.params;
//     const { requester_id, seat_no } = req.body;

//     if (!requester_id || seat_no === undefined || seat_no === null) {
//       return res.status(400).json({
//         success: false,
//         message: "requester_id and seat_no are required",
//       });
//     }

//     const { roomExists, isGroupLeader } = await getRequesterRoles(
//       room_uid,
//       requester_id
//     );

//     if (!roomExists) {
//       return res.status(404).json({ success: false, message: "Room not found" });
//     }

//     if (!isGroupLeader) {
//       return res.status(403).json({
//         success: false,
//         message: "Only group_leader can lock a seat",
//       });
//     }

//     const result = await pool.query(
//       `UPDATE rooms
//        SET
//          locked_seats = CASE
//            WHEN NOT ($2::INT = ANY(locked_seats))
//            THEN array_append(locked_seats, $2::INT)
//            ELSE locked_seats
//          END,
//          available_seats = array_remove(available_seats, $2::INT),
//          updated_at = CURRENT_TIMESTAMP
//        WHERE room_uid = $1 AND $2::INT = ANY(seats)
//        RETURNING *`,
//       [room_uid, parseInt(seat_no, 10)]
//     );

//     if (result.rows.length === 0) {
//       return res.status(400).json({
//         success: false,
//         message: "Seat does not exist in this room",
//       });
//     }

//     return res.status(200).json({
//       success: true,
//       message: `Seat ${seat_no} locked successfully`,
//       data: result.rows[0],
//     });
//   } catch (error) {
//     console.error("Lock Seat Error:", error);
//     return res.status(500).json({
//       success: false,
//       message: "Failed to lock seat",
//       error: error.message,
//     });
//   }
// };

// // ======================================
// // 11. MUTE MEMBER (group_leader OR special_members)
// // ======================================
// const muteMember = async (req, res) => {
//   try {
//     const { room_uid } = req.params;
//     const { requester_id, target_user_id } = req.body;

//     if (!requester_id || !target_user_id) {
//       return res.status(400).json({
//         success: false,
//         message: "requester_id and target_user_id are required",
//       });
//     }

//     const { roomExists, isSpecialMember, isGroupLeader } =
//       await getRequesterRoles(room_uid, requester_id);

//     if (!roomExists) {
//       return res.status(404).json({ success: false, message: "Room not found" });
//     }

//     if (!isSpecialMember && !isGroupLeader) {
//       return res.status(403).json({
//         success: false,
//         message: "Only group_leader or special_members can mute a member",
//       });
//     }

//     const roomResult = await pool.query(
//       `UPDATE rooms
//        SET
//          muted_members = CASE
//            WHEN NOT ($2 = ANY(muted_members))
//            THEN array_append(muted_members, $2)
//            ELSE muted_members
//          END,
//          updated_at = CURRENT_TIMESTAMP
//        WHERE room_uid = $1
//        RETURNING *`,
//       [room_uid, String(target_user_id)]
//     );

//     await pool.query(
//       `UPDATE room_members
//        SET mic_allowed = FALSE, updated_at = CURRENT_TIMESTAMP
//        WHERE room_uid = $1 AND user_id = $2`,
//       [room_uid, target_user_id]
//     );

//     return res.status(200).json({
//       success: true,
//       message: "Member muted successfully",
//       data: roomResult.rows[0],
//     });
//   } catch (error) {
//     console.error("Mute Member Error:", error);
//     return res.status(500).json({
//       success: false,
//       message: "Failed to mute member",
//       error: error.message,
//     });
//   }
// };

// // ======================================
// // 12. MUTE SEATS (group_leader OR special_members)
// // ======================================
// const muteSeats = async (req, res) => {
//   try {
//     const { room_uid } = req.params;
//     const { requester_id, seat_no } = req.body;

//     if (!requester_id || seat_no === undefined || seat_no === null) {
//       return res.status(400).json({
//         success: false,
//         message: "requester_id and seat_no are required",
//       });
//     }

//     const { roomExists, isSpecialMember, isGroupLeader } =
//       await getRequesterRoles(room_uid, requester_id);

//     if (!roomExists) {
//       return res.status(404).json({ success: false, message: "Room not found" });
//     }

//     if (!isSpecialMember && !isGroupLeader) {
//       return res.status(403).json({
//         success: false,
//         message: "Only group_leader or special_members can mute a seat",
//       });
//     }

//     const seatNum = parseInt(seat_no, 10);

//     const roomResult = await pool.query(
//       `UPDATE rooms
//        SET
//          muted_seats = CASE
//            WHEN NOT ($2::INT = ANY(muted_seats))
//            THEN array_append(muted_seats, $2::INT)
//            ELSE muted_seats
//          END,
//          updated_at = CURRENT_TIMESTAMP
//        WHERE room_uid = $1 AND $2::INT = ANY(seats)
//        RETURNING *`,
//       [room_uid, seatNum]
//     );

//     if (roomResult.rows.length === 0) {
//       return res.status(400).json({
//         success: false,
//         message: "Seat does not exist in this room",
//       });
//     }

//     // Also turn off mic for whoever is currently on that seat
//     await pool.query(
//       `UPDATE room_members
//        SET mic_allowed = FALSE, updated_at = CURRENT_TIMESTAMP
//        WHERE room_uid = $1 AND seat_no = $2`,
//       [room_uid, seatNum]
//     );

//     return res.status(200).json({
//       success: true,
//       message: `Seat ${seatNum} muted successfully`,
//       data: roomResult.rows[0],
//     });
//   } catch (error) {
//     console.error("Mute Seats Error:", error);
//     return res.status(500).json({
//       success: false,
//       message: "Failed to mute seat",
//       error: error.message,
//     });
//   }
// };

// // ======================================
// // 13. MAKE GROUP LEADER (ONLY special_members)
// // ======================================
// const makeGroupLeader = async (req, res) => {
//   try {
//     const { room_uid } = req.params;
//     const { requester_id, target_user_id } = req.body;

//     if (!requester_id || !target_user_id) {
//       return res.status(400).json({
//         success: false,
//         message: "requester_id and target_user_id are required",
//       });
//     }

//     const { roomExists, isSpecialMember } = await getRequesterRoles(
//       room_uid,
//       requester_id
//     );

//     if (!roomExists) {
//       return res.status(404).json({ success: false, message: "Room not found" });
//     }

//     if (!isSpecialMember) {
//       return res.status(403).json({
//         success: false,
//         message: "Only special_members can assign a group_leader",
//       });
//     }

//     const result = await pool.query(
//       `UPDATE room_members
//        SET group_role = 'group_leader', updated_at = CURRENT_TIMESTAMP
//        WHERE room_uid = $1 AND user_id = $2
//        RETURNING *`,
//       [room_uid, target_user_id]
//     );

//     if (result.rows.length === 0) {
//       return res.status(404).json({
//         success: false,
//         message: "Target user is not a member of this room",
//       });
//     }

//     return res.status(200).json({
//       success: true,
//       message: "Member promoted to group_leader successfully",
//       data: result.rows[0],
//     });
//   } catch (error) {
//     console.error("Make Group Leader Error:", error);
//     return res.status(500).json({
//       success: false,
//       message: "Failed to assign group leader",
//       error: error.message,
//     });
//   }
// };

// // ======================================
// // 14. KICK OUT MEMBER FROM SEAT (special_members OR group_leader)
// // ======================================
// const kickOutMemberSeat = async (req, res) => {
//   try {
//     const { room_uid } = req.params;
//     const { requester_id, target_user_id } = req.body;

//     if (!requester_id || !target_user_id) {
//       return res.status(400).json({
//         success: false,
//         message: "requester_id and target_user_id are required",
//       });
//     }

//     const { roomExists, isSpecialMember, isGroupLeader } =
//       await getRequesterRoles(room_uid, requester_id);

//     if (!roomExists) {
//       return res.status(404).json({ success: false, message: "Room not found" });
//     }

//     if (!isSpecialMember && !isGroupLeader) {
//       return res.status(403).json({
//         success: false,
//         message: "Only special_members or group_leader can kick a member from a seat",
//       });
//     }

//     // Get member's current seat
//     const memberCheck = await pool.query(
//       `SELECT seat_no FROM room_members WHERE room_uid = $1 AND user_id = $2`,
//       [room_uid, target_user_id]
//     );

//     if (memberCheck.rows.length === 0) {
//       return res.status(404).json({
//         success: false,
//         message: "Target user is not a member of this room",
//       });
//     }

//     const freedSeat = memberCheck.rows[0].seat_no;

//     if (freedSeat === null) {
//       return res.status(400).json({
//         success: false,
//         message: "Target user is not currently on any seat",
//       });
//     }

//     // Remove seat and disable mic for the member
//     const updatedMember = await pool.query(
//       `UPDATE room_members
//        SET seat_no = NULL, mic_allowed = FALSE, updated_at = CURRENT_TIMESTAMP
//        WHERE room_uid = $1 AND user_id = $2
//        RETURNING *`,
//       [room_uid, target_user_id]
//     );

//     // Return the seat to available_seats (if not locked)
//     const updatedRoom = await pool.query(
//       `UPDATE rooms
//        SET
//          available_seats = CASE
//            WHEN NOT ($2::INT = ANY(available_seats))
//              AND NOT ($2::INT = ANY(locked_seats))
//            THEN array_append(available_seats, $2::INT)
//            ELSE available_seats
//          END,
//          updated_at = CURRENT_TIMESTAMP
//        WHERE room_uid = $1
//        RETURNING *`,
//       [room_uid, freedSeat]
//     );

//     return res.status(200).json({
//       success: true,
//       message: `Member kicked out from seat ${freedSeat}`,
//       member: updatedMember.rows[0],
//       room: updatedRoom.rows[0],
//     });
//   } catch (error) {
//     console.error("Kick Out Member Seat Error:", error);
//     return res.status(500).json({
//       success: false,
//       message: "Failed to kick member from seat",
//       error: error.message,
//     });
//   }
// };

// // ======================================
// // EXPORT ALL FUNCTIONS
// // ======================================
// module.exports = {
//   createRoom,
//   getAllRooms,
//   updateRoom,
//   deleteRoom,
//   addRoomMembers,
//   removeRoomMembers,
//   getMyRooms,
//   getAllAvailableSeats,
//   addSeats,
//   lockSeat,
//   muteMember,
//   muteSeats,
//   makeGroupLeader,
//   kickOutMemberSeat,
// };


// // module/room/roomModule.js
// const pool = require("../../config/connection");

// // =====================================================
// // CREATE ROOMS & ROOM_MEMBERS TABLES
// // =====================================================
// (async () => {
//     try {
//         await pool.query(`
//             CREATE TABLE IF NOT EXISTS rooms (
//                 id SERIAL PRIMARY KEY,
//                 room_uid VARCHAR(50) UNIQUE NOT NULL,
//                 user_id INT NOT NULL,
//                 room_name VARCHAR(150) NOT NULL,
//                 room_role VARCHAR(50) DEFAULT 'members'
//                     CHECK (room_role IN ('members', 'special_members')),
//                 room_level INT DEFAULT 1,
//                 members TEXT[] DEFAULT '{}',
//                 total_seats INT DEFAULT 0,
//                 seats INT[] DEFAULT '{}',
//                 locked_seats INT[] DEFAULT '{}',
//                 available_seats INT[] DEFAULT '{}',
//                 muted_members TEXT[] DEFAULT '{}',
//                 muted_seats INT[] DEFAULT '{}',
//                 is_active BOOLEAN DEFAULT TRUE,
//                 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
//                 updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
//                 FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
//             );
//         `);

//         await pool.query(`
//             ALTER TABLE rooms
//                 ADD COLUMN IF NOT EXISTS total_seats INT DEFAULT 0,
//                 ADD COLUMN IF NOT EXISTS seats INT[] DEFAULT '{}',
//                 ADD COLUMN IF NOT EXISTS locked_seats INT[] DEFAULT '{}',
//                 ADD COLUMN IF NOT EXISTS available_seats INT[] DEFAULT '{}',
//                 ADD COLUMN IF NOT EXISTS muted_members TEXT[] DEFAULT '{}',
//                 ADD COLUMN IF NOT EXISTS muted_seats INT[] DEFAULT '{}';
//         `);

//         await pool.query(`
//             CREATE TABLE IF NOT EXISTS room_members (
//                 id SERIAL PRIMARY KEY,
//                 room_member_uid VARCHAR(50) UNIQUE NOT NULL,
//                 room_uid VARCHAR(50) NOT NULL,
//                 user_id INT NOT NULL,
//                 mic_allowed BOOLEAN DEFAULT FALSE,
//                 group_role VARCHAR(30) DEFAULT 'member'
//                     CHECK (group_role IN ('group_leader', 'member')),
//                 seat_no INT DEFAULT NULL,
//                 joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
//                 updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
//                 UNIQUE (room_uid, user_id),
//                 FOREIGN KEY (room_uid) REFERENCES rooms(room_uid) ON DELETE CASCADE,
//                 FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
//             );
//         `);

//         console.log("Rooms and room_members tables ready");
//     } catch (err) {
//         console.error("Error creating room tables:", err.message);
//     }
// })();


// // =====================================================
// // HELPER: CHECK REQUESTER ROLES
// // =====================================================
// const getRequesterRoles = async (room_uid, requester_id) => {
//     const roomRes = await pool.query(
//         `SELECT user_id, room_role FROM rooms WHERE room_uid = $1`,
//         [room_uid]
//     );

//     if (roomRes.rows.length === 0) {
//         return { roomExists: false, isSpecialMember: false, isGroupLeader: false };
//     }

//     const room = roomRes.rows[0];
//     const isSpecialMember =
//         room.room_role === "special_members" &&
//         String(room.user_id) === String(requester_id);

//     const memberRes = await pool.query(
//         `SELECT group_role FROM room_members WHERE room_uid = $1 AND user_id = $2`,
//         [room_uid, requester_id]
//     );

//     const isGroupLeader =
//         memberRes.rows.length > 0 && memberRes.rows[0].group_role === "group_leader";

//     return { roomExists: true, isSpecialMember, isGroupLeader };
// };


// // =====================================================
// // 1. CREATE ROOM
// // =====================================================
// const createRoom = async ({
//     room_uid,
//     user_id,
//     room_name,
//     room_role,
//     room_level,
//     total_seats,
//     seats,
//     available_seats
// }) => {
//     const result = await pool.query(
//         `INSERT INTO rooms
//             (room_uid, user_id, room_name, room_role, room_level, total_seats, seats, available_seats)
//          VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
//          RETURNING *`,
//         [room_uid, user_id, room_name, room_role, room_level, total_seats, seats, available_seats]
//     );
//     return result.rows[0];
// };


// // =====================================================
// // 2. GET ALL ROOMS
// // =====================================================
// const getAllRooms = async () => {
//     const result = await pool.query(
//         `SELECT * FROM rooms ORDER BY created_at DESC`
//     );
//     return result.rows;
// };


// // =====================================================
// // 3. UPDATE ROOM
// // =====================================================
// const updateRoom = async (room_uid, { room_name, room_role, room_level, is_active }) => {
//     const result = await pool.query(
//         `UPDATE rooms
//          SET
//             room_name = COALESCE($1, room_name),
//             room_role = COALESCE($2, room_role),
//             room_level = COALESCE($3, room_level),
//             is_active = COALESCE($4, is_active),
//             updated_at = CURRENT_TIMESTAMP
//          WHERE room_uid = $5
//          RETURNING *`,
//         [room_name ?? null, room_role ?? null, room_level ?? null, is_active ?? null, room_uid]
//     );
//     return result.rows[0] || null;
// };


// // =====================================================
// // 4. DELETE ROOM
// // =====================================================
// const deleteRoom = async (room_uid) => {
//     const result = await pool.query(
//         `DELETE FROM rooms WHERE room_uid = $1 RETURNING *`,
//         [room_uid]
//     );
//     return result.rows[0] || null;
// };


// // =====================================================
// // 5. ADD ROOM MEMBERS
// // =====================================================
// const addRoomMembers = async ({
//     room_uid,
//     room_member_uid,
//     user_id,
//     group_role = "member",
//     mic_allowed = false,
//     seat_no = null
// }) => {
//     const roomResult = await pool.query(
//         `UPDATE rooms
//          SET
//             members = CASE
//                 WHEN NOT ($2 = ANY(members)) THEN array_append(members, $2)
//                 ELSE members
//             END,
//             updated_at = CURRENT_TIMESTAMP
//          WHERE room_uid = $1
//          RETURNING *`,
//         [room_uid, String(user_id)]
//     );

//     if (roomResult.rows.length === 0) return null;

//     const memberResult = await pool.query(
//         `INSERT INTO room_members
//             (room_member_uid, room_uid, user_id, mic_allowed, group_role, seat_no)
//          VALUES ($1, $2, $3, $4, $5, $6)
//          ON CONFLICT (room_uid, user_id) DO NOTHING
//          RETURNING *`,
//         [room_member_uid, room_uid, user_id, mic_allowed, group_role, seat_no]
//     );

//     return {
//         room: roomResult.rows[0],
//         member: memberResult.rows[0] || null
//     };
// };


// // =====================================================
// // 6. REMOVE ROOM MEMBERS
// // =====================================================
// const removeRoomMembers = async (room_uid, user_id) => {
//     const memberRes = await pool.query(
//         `DELETE FROM room_members
//          WHERE room_uid = $1 AND user_id = $2
//          RETURNING seat_no`,
//         [room_uid, user_id]
//     );

//     const freedSeat = memberRes.rows[0]?.seat_no ?? null;

//     const result = await pool.query(
//         `UPDATE rooms
//          SET
//             members = array_remove(members, $2),
//             muted_members = array_remove(muted_members, $2),
//             available_seats = CASE
//                 WHEN $3::INT IS NOT NULL
//                     AND NOT ($3::INT = ANY(available_seats))
//                     AND NOT ($3::INT = ANY(locked_seats))
//                 THEN array_append(available_seats, $3::INT)
//                 ELSE available_seats
//             END,
//             updated_at = CURRENT_TIMESTAMP
//          WHERE room_uid = $1
//          RETURNING *`,
//         [room_uid, String(user_id), freedSeat]
//     );

//     return result.rows[0] || null;
// };


// // =====================================================
// // 7. GET MY ROOMS
// // =====================================================
// const getMyRooms = async (user_id) => {
//     const result = await pool.query(
//         `SELECT * FROM rooms WHERE user_id = $1 ORDER BY created_at DESC`,
//         [user_id]
//     );
//     return result.rows;
// };


// // =====================================================
// // 8. GET ALL AVAILABLE SEATS
// // =====================================================
// const getAllAvailableSeats = async (room_uid) => {
//     const result = await pool.query(
//         `SELECT room_uid, total_seats, seats, available_seats, locked_seats, muted_seats
//          FROM rooms
//          WHERE room_uid = $1`,
//         [room_uid]
//     );
//     return result.rows[0] || null;
// };


// // =====================================================
// // 9. ADD SEATS
// // =====================================================
// const addSeats = async (room_uid, count) => {
//     const currentRoom = await pool.query(
//         `SELECT total_seats FROM rooms WHERE room_uid = $1`,
//         [room_uid]
//     );

//     if (currentRoom.rows.length === 0) return null;

//     const currentTotal = currentRoom.rows[0].total_seats || 0;
//     const newSeats = Array.from({ length: count }, (_, i) => currentTotal + i + 1);

//     const result = await pool.query(
//         `UPDATE rooms
//          SET
//             total_seats = total_seats + $2,
//             seats = seats || $3::INT[],
//             available_seats = available_seats || $3::INT[],
//             updated_at = CURRENT_TIMESTAMP
//          WHERE room_uid = $1
//          RETURNING *`,
//         [room_uid, count, newSeats]
//     );

//     return result.rows[0] || null;
// };


// // =====================================================
// // 10. LOCK SEAT
// // =====================================================
// const lockSeat = async (room_uid, seat_no) => {
//     const result = await pool.query(
//         `UPDATE rooms
//          SET
//             locked_seats = CASE
//                 WHEN NOT ($2::INT = ANY(locked_seats))
//                 THEN array_append(locked_seats, $2::INT)
//                 ELSE locked_seats
//             END,
//             available_seats = array_remove(available_seats, $2::INT),
//             updated_at = CURRENT_TIMESTAMP
//          WHERE room_uid = $1 AND $2::INT = ANY(seats)
//          RETURNING *`,
//         [room_uid, seat_no]
//     );

//     return result.rows[0] || null;
// };


// // =====================================================
// // 11. MUTE MEMBER
// // =====================================================
// const muteMember = async (room_uid, target_user_id) => {
//     const roomResult = await pool.query(
//         `UPDATE rooms
//          SET
//             muted_members = CASE
//                 WHEN NOT ($2 = ANY(muted_members))
//                 THEN array_append(muted_members, $2)
//                 ELSE muted_members
//             END,
//             updated_at = CURRENT_TIMESTAMP
//          WHERE room_uid = $1
//          RETURNING *`,
//         [room_uid, String(target_user_id)]
//     );

//     if (roomResult.rows.length === 0) return null;

//     await pool.query(
//         `UPDATE room_members
//          SET mic_allowed = FALSE, updated_at = CURRENT_TIMESTAMP
//          WHERE room_uid = $1 AND user_id = $2`,
//         [room_uid, target_user_id]
//     );

//     return roomResult.rows[0];
// };


// // =====================================================
// // 12. MUTE SEATS
// // =====================================================
// const muteSeats = async (room_uid, seat_no) => {
//     const roomResult = await pool.query(
//         `UPDATE rooms
//          SET
//             muted_seats = CASE
//                 WHEN NOT ($2::INT = ANY(muted_seats))
//                 THEN array_append(muted_seats, $2::INT)
//                 ELSE muted_seats
//             END,
//             updated_at = CURRENT_TIMESTAMP
//          WHERE room_uid = $1 AND $2::INT = ANY(seats)
//          RETURNING *`,
//         [room_uid, seat_no]
//     );

//     if (roomResult.rows.length === 0) return null;

//     await pool.query(
//         `UPDATE room_members
//          SET mic_allowed = FALSE, updated_at = CURRENT_TIMESTAMP
//          WHERE room_uid = $1 AND seat_no = $2`,
//         [room_uid, seat_no]
//     );

//     return roomResult.rows[0];
// };


// // =====================================================
// // 13. MAKE GROUP LEADER
// // =====================================================
// const makeGroupLeader = async (room_uid, target_user_id) => {
//     const result = await pool.query(
//         `UPDATE room_members
//          SET group_role = 'group_leader', updated_at = CURRENT_TIMESTAMP
//          WHERE room_uid = $1 AND user_id = $2
//          RETURNING *`,
//         [room_uid, target_user_id]
//     );
//     return result.rows[0] || null;
// };


// // =====================================================
// // 14. KICK OUT MEMBER FROM SEAT
// // =====================================================
// const kickOutMemberSeat = async (room_uid, target_user_id) => {
//     const memberCheck = await pool.query(
//         `SELECT seat_no FROM room_members WHERE room_uid = $1 AND user_id = $2`,
//         [room_uid, target_user_id]
//     );

//     if (memberCheck.rows.length === 0) return { error: "NOT_MEMBER" };

//     const freedSeat = memberCheck.rows[0].seat_no;
//     if (freedSeat === null) return { error: "NO_SEAT" };

//     const updatedMember = await pool.query(
//         `UPDATE room_members
//          SET seat_no = NULL, mic_allowed = FALSE, updated_at = CURRENT_TIMESTAMP
//          WHERE room_uid = $1 AND user_id = $2
//          RETURNING *`,
//         [room_uid, target_user_id]
//     );

//     const updatedRoom = await pool.query(
//         `UPDATE rooms
//          SET
//             available_seats = CASE
//                 WHEN NOT ($2::INT = ANY(available_seats))
//                     AND NOT ($2::INT = ANY(locked_seats))
//                 THEN array_append(available_seats, $2::INT)
//                 ELSE available_seats
//             END,
//             updated_at = CURRENT_TIMESTAMP
//          WHERE room_uid = $1
//          RETURNING *`,
//         [room_uid, freedSeat]
//     );

//     return {
//         freedSeat,
//         member: updatedMember.rows[0],
//         room: updatedRoom.rows[0]
//     };
// };


// module.exports = {
//     getRequesterRoles,
//     createRoom,
//     getAllRooms,
//     updateRoom,
//     deleteRoom,
//     addRoomMembers,
//     removeRoomMembers,
//     getMyRooms,
//     getAllAvailableSeats,
//     addSeats,
//     lockSeat,
//     muteMember,
//     muteSeats,
//     makeGroupLeader,
//     kickOutMemberSeat
// };


// module/Room/roomModule.js




/// changes by kashifffffff





// const crypto = require("crypto");
// const pool = require("../../config/connection");

// // =====================================================
// // CREATE ROOMS & ROOM_MEMBERS TABLES
// // =====================================================
// (async () => {
//     try {
//         await pool.query(`
//             CREATE TABLE IF NOT EXISTS rooms (
//                 id SERIAL PRIMARY KEY,
//                 room_uid VARCHAR(50) UNIQUE NOT NULL,
//                 user_id INT NOT NULL,
//                 room_name VARCHAR(150) NOT NULL,
//                 room_role VARCHAR(50) DEFAULT 'members'
//                     CHECK (room_role IN ('members', 'special_members')),
//                 room_level INT DEFAULT 1,
//                 members TEXT[] DEFAULT '{}',
//                 total_seats INT DEFAULT 0,
//                 seats INT[] DEFAULT '{}',
//                 locked_seats INT[] DEFAULT '{}',
//                 available_seats INT[] DEFAULT '{}',
//                 muted_members TEXT[] DEFAULT '{}',
//                 muted_seats INT[] DEFAULT '{}',
//                 is_active BOOLEAN DEFAULT TRUE,
//                 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
//                 updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
//                 FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
//             );
//         `);

//         await pool.query(`
//             ALTER TABLE rooms
//                 ADD COLUMN IF NOT EXISTS total_seats INT DEFAULT 0,
//                 ADD COLUMN IF NOT EXISTS seats INT[] DEFAULT '{}',
//                 ADD COLUMN IF NOT EXISTS locked_seats INT[] DEFAULT '{}',
//                 ADD COLUMN IF NOT EXISTS available_seats INT[] DEFAULT '{}',
//                 ADD COLUMN IF NOT EXISTS muted_members TEXT[] DEFAULT '{}',
//                 ADD COLUMN IF NOT EXISTS muted_seats INT[] DEFAULT '{}';
//         `);

//         await pool.query(`
//             CREATE TABLE IF NOT EXISTS room_members (
//                 id SERIAL PRIMARY KEY,
//                 room_member_uid VARCHAR(50) UNIQUE NOT NULL,
//                 room_uid VARCHAR(50) NOT NULL,
//                 user_id INT NOT NULL,
//                 mic_allowed BOOLEAN DEFAULT FALSE,
//                 group_role VARCHAR(30) DEFAULT 'member'
//                     CHECK (group_role IN ('group_leader', 'member')),
//                 seat_no INT DEFAULT NULL,
//                 joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
//                 updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
//                 UNIQUE (room_uid, user_id),
//                 FOREIGN KEY (room_uid) REFERENCES rooms(room_uid) ON DELETE CASCADE,
//                 FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
//             );
//         `);

//         console.log("Rooms and room_members tables ready");
//     } catch (err) {
//         console.error("Error creating room tables:", err.message);
//     }
// })();


// // =====================================================
// // HELPER: CHECK REQUESTER ROLES
// // =====================================================
// const getRequesterRoles = async (room_uid, requester_id) => {
//     const roomRes = await pool.query(
//         `SELECT user_id, room_role FROM rooms WHERE room_uid = $1`,
//         [room_uid]
//     );

//     if (roomRes.rows.length === 0) {
//         return { roomExists: false, isSpecialMember: false, isGroupLeader: false };
//     }

//     const room = roomRes.rows[0];
//     const isSpecialMember =
//         room.room_role === "special_members" &&
//         String(room.user_id) === String(requester_id);

//     const memberRes = await pool.query(
//         `SELECT group_role FROM room_members WHERE room_uid = $1 AND user_id = $2`,
//         [room_uid, requester_id]
//     );

//     const isGroupLeader =
//         memberRes.rows.length > 0 && memberRes.rows[0].group_role === "group_leader";

//     return { roomExists: true, isSpecialMember, isGroupLeader };
// };


// // =====================================================
// // 1. CREATE ROOM (Auto-adds creator as group_leader)
// // =====================================================
// const createRoom = async ({
//     room_uid,
//     user_id,
//     room_name,
//     room_role,
//     room_level,
//     total_seats,
//     seats,
//     available_seats
// }) => {
//     const result = await pool.query(
//         `INSERT INTO rooms
//             (room_uid, user_id, room_name, room_role, room_level, members, total_seats, seats, available_seats)
//          VALUES ($1, $2, $3, $4, $5, ARRAY[$6], $7, $8, $9)
//          RETURNING *`,
//         [
//             room_uid,
//             user_id,
//             room_name,
//             room_role,
//             room_level,
//             String(user_id),
//             total_seats,
//             seats,
//             available_seats
//         ]
//     );

//     const creatorMemberUid = `RM-${crypto.randomBytes(4).toString("hex")}`;
//     await pool.query(
//         `INSERT INTO room_members
//             (room_member_uid, room_uid, user_id, mic_allowed, group_role, seat_no)
//          VALUES ($1, $2, $3, TRUE, 'group_leader', NULL)
//          ON CONFLICT (room_uid, user_id) DO NOTHING`,
//         [creatorMemberUid, room_uid, user_id]
//     );

//     return result.rows[0];
// };


// // =====================================================
// // 2. GET ALL ROOMS
// // =====================================================
// const getAllRooms = async () => {
//     const result = await pool.query(
//         `SELECT * FROM rooms ORDER BY created_at DESC`
//     );
//     return result.rows;
// };


// // =====================================================
// // 3. UPDATE ROOM
// // =====================================================
// const updateRoom = async (room_uid, { room_name, room_role, room_level, is_active }) => {
//     const result = await pool.query(
//         `UPDATE rooms
//          SET
//             room_name = COALESCE($1, room_name),
//             room_role = COALESCE($2, room_role),
//             room_level = COALESCE($3, room_level),
//             is_active = COALESCE($4, is_active),
//             updated_at = CURRENT_TIMESTAMP
//          WHERE room_uid = $5
//          RETURNING *`,
//         [room_name ?? null, room_role ?? null, room_level ?? null, is_active ?? null, room_uid]
//     );
//     return result.rows[0] || null;
// };


// // =====================================================
// // 4. DELETE ROOM
// // =====================================================
// const deleteRoom = async (room_uid) => {
//     const result = await pool.query(
//         `DELETE FROM rooms WHERE room_uid = $1 RETURNING *`,
//         [room_uid]
//     );
//     return result.rows[0] || null;
// };


// // =====================================================
// // 5. ADD ROOM MEMBERS (Updates available_seats if seat_no passed)
// // =====================================================
// const addRoomMembers = async ({
//     room_uid,
//     room_member_uid,
//     user_id,
//     group_role = "member",
//     mic_allowed = false,
//     seat_no = null
// }) => {
//     const roomCheck = await pool.query(
//         `SELECT available_seats, locked_seats FROM rooms WHERE room_uid = $1`,
//         [room_uid]
//     );
//     if (roomCheck.rows.length === 0) return null;

//     let allocatedSeat = null;
//     if (seat_no !== null && seat_no !== undefined) {
//         const seatNum = parseInt(seat_no, 10);
//         const { available_seats, locked_seats } = roomCheck.rows[0];
//         if (locked_seats.includes(seatNum) || !available_seats.includes(seatNum)) {
//             return { error: "SEAT_UNAVAILABLE" };
//         }
//         allocatedSeat = seatNum;
//     }

//     const roomResult = await pool.query(
//         `UPDATE rooms
//          SET
//             members = CASE
//                 WHEN NOT ($2 = ANY(members)) THEN array_append(members, $2)
//                 ELSE members
//             END,
//             available_seats = CASE
//                 WHEN $3::INT IS NOT NULL THEN array_remove(available_seats, $3::INT)
//                 ELSE available_seats
//             END,
//             updated_at = CURRENT_TIMESTAMP
//          WHERE room_uid = $1
//          RETURNING *`,
//         [room_uid, String(user_id), allocatedSeat]
//     );

//     const memberResult = await pool.query(
//         `INSERT INTO room_members
//             (room_member_uid, room_uid, user_id, mic_allowed, group_role, seat_no)
//          VALUES ($1, $2, $3, $4, $5, $6)
//          ON CONFLICT (room_uid, user_id) DO NOTHING
//          RETURNING *`,
//         [room_member_uid, room_uid, user_id, mic_allowed, group_role, allocatedSeat]
//     );

//     return {
//         room: roomResult.rows[0],
//         member: memberResult.rows[0] || null
//     };
// };


// // =====================================================
// // 6. REMOVE ROOM MEMBERS
// // =====================================================
// const removeRoomMembers = async (room_uid, user_id) => {
//     const memberRes = await pool.query(
//         `DELETE FROM room_members
//          WHERE room_uid = $1 AND user_id = $2
//          RETURNING seat_no`,
//         [room_uid, user_id]
//     );

//     const freedSeat = memberRes.rows[0]?.seat_no ?? null;

//     const result = await pool.query(
//         `UPDATE rooms
//          SET
//             members = array_remove(members, $2),
//             muted_members = array_remove(muted_members, $2),
//             available_seats = CASE
//                 WHEN $3::INT IS NOT NULL
//                     AND NOT ($3::INT = ANY(available_seats))
//                     AND NOT ($3::INT = ANY(locked_seats))
//                 THEN array_append(available_seats, $3::INT)
//                 ELSE available_seats
//             END,
//             updated_at = CURRENT_TIMESTAMP
//          WHERE room_uid = $1
//          RETURNING *`,
//         [room_uid, String(user_id), freedSeat]
//     );

//     return result.rows[0] || null;
// };


// // =====================================================
// // 7. GET MY ROOMS
// // =====================================================
// // const getMyRooms = async (user_id) => {
// //     const result = await pool.query(
// //         `SELECT * FROM rooms WHERE user_id = $1 ORDER BY created_at DESC`,
// //         [user_id]
// //     );
// //     return result.rows;
// // };
// const getMyRooms = async (user_id) => {
//     const result = await pool.query(
//         `SELECT * FROM rooms WHERE user_id = $1 OR $1::text = ANY(members) ORDER BY created_at DESC`,
//         [user_id]
//     );
//     return result.rows;
// };


// // =====================================================
// // 8. GET ALL AVAILABLE SEATS
// // =====================================================
// const getAllAvailableSeats = async (room_uid) => {
//     const result = await pool.query(
//         `SELECT room_uid, total_seats, seats, available_seats, locked_seats, muted_seats
//          FROM rooms
//          WHERE room_uid = $1`,
//         [room_uid]
//     );
//     return result.rows[0] || null;
// };


// // =====================================================
// // 9. ADD SEATS
// // =====================================================
// const addSeats = async (room_uid, count) => {
//     const currentRoom = await pool.query(
//         `SELECT total_seats FROM rooms WHERE room_uid = $1`,
//         [room_uid]
//     );

//     if (currentRoom.rows.length === 0) return null;

//     const currentTotal = currentRoom.rows[0].total_seats || 0;
//     const newSeats = Array.from({ length: count }, (_, i) => currentTotal + i + 1);

//     const result = await pool.query(
//         `UPDATE rooms
//          SET
//             total_seats = total_seats + $2,
//             seats = seats || $3::INT[],
//             available_seats = available_seats || $3::INT[],
//             updated_at = CURRENT_TIMESTAMP
//          WHERE room_uid = $1
//          RETURNING *`,
//         [room_uid, count, newSeats]
//     );

//     return result.rows[0] || null;
// };


// // =====================================================
// // 10. TAKE SEAT (Member claims an available seat)
// // =====================================================
// const takeSeat = async (room_uid, user_id, seat_no) => {
//     const memberCheck = await pool.query(
//         `SELECT seat_no FROM room_members WHERE room_uid = $1 AND user_id = $2`,
//         [room_uid, user_id]
//     );
//     if (memberCheck.rows.length === 0) return { error: "NOT_MEMBER" };

//     const oldSeat = memberCheck.rows[0].seat_no;

//     const roomCheck = await pool.query(
//         `SELECT available_seats, locked_seats, muted_seats, muted_members
//          FROM rooms WHERE room_uid = $1`,
//         [room_uid]
//     );
//     if (roomCheck.rows.length === 0) return { error: "ROOM_NOT_FOUND" };

//     const { available_seats, locked_seats, muted_seats, muted_members } = roomCheck.rows[0];
//     if (locked_seats.includes(seat_no) || !available_seats.includes(seat_no)) {
//         return { error: "SEAT_UNAVAILABLE" };
//     }

//     const isMuted =
//         muted_seats.includes(seat_no) || muted_members.includes(String(user_id));

//     const updatedMember = await pool.query(
//         `UPDATE room_members
//          SET seat_no = $3, mic_allowed = $4, updated_at = CURRENT_TIMESTAMP
//          WHERE room_uid = $1 AND user_id = $2
//          RETURNING *`,
//         [room_uid, user_id, seat_no, !isMuted]
//     );

//     // Remove new seat from available_seats; return oldSeat if they switched seats
//     const updatedRoom = await pool.query(
//         `UPDATE rooms
//          SET
//             available_seats = CASE
//                 WHEN $3::INT IS NOT NULL AND NOT ($3::INT = ANY(locked_seats))
//                 THEN array_append(array_remove(available_seats, $2::INT), $3::INT)
//                 ELSE array_remove(available_seats, $2::INT)
//             END,
//             updated_at = CURRENT_TIMESTAMP
//          WHERE room_uid = $1
//          RETURNING *`,
//         [room_uid, seat_no, oldSeat]
//     );

//     return {
//         member: updatedMember.rows[0],
//         room: updatedRoom.rows[0]
//     };
// };


// // =====================================================
// // 11. LOCK SEAT
// // =====================================================
// const lockSeat = async (room_uid, seat_no) => {
//     const result = await pool.query(
//         `UPDATE rooms
//          SET
//             locked_seats = CASE
//                 WHEN NOT ($2::INT = ANY(locked_seats))
//                 THEN array_append(locked_seats, $2::INT)
//                 ELSE locked_seats
//             END,
//             available_seats = array_remove(available_seats, $2::INT),
//             updated_at = CURRENT_TIMESTAMP
//          WHERE room_uid = $1 AND $2::INT = ANY(seats)
//          RETURNING *`,
//         [room_uid, seat_no]
//     );

//     return result.rows[0] || null;
// };


// // =====================================================
// // 12. UNLOCK SEAT
// // =====================================================
// const unlockSeat = async (room_uid, seat_no) => {
//     const occupiedRes = await pool.query(
//         `SELECT id FROM room_members WHERE room_uid = $1 AND seat_no = $2`,
//         [room_uid, seat_no]
//     );
//     const isOccupied = occupiedRes.rows.length > 0;

//     const result = await pool.query(
//         `UPDATE rooms
//          SET
//             locked_seats = array_remove(locked_seats, $2::INT),
//             available_seats = CASE
//                 WHEN $3::BOOLEAN = FALSE AND NOT ($2::INT = ANY(available_seats))
//                 THEN array_append(available_seats, $2::INT)
//                 ELSE available_seats
//             END,
//             updated_at = CURRENT_TIMESTAMP
//          WHERE room_uid = $1 AND $2::INT = ANY(seats)
//          RETURNING *`,
//         [room_uid, seat_no, isOccupied]
//     );

//     return result.rows[0] || null;
// };


// // =====================================================
// // 13. MUTE MEMBER
// // =====================================================
// const muteMember = async (room_uid, target_user_id) => {
//     const roomResult = await pool.query(
//         `UPDATE rooms
//          SET
//             muted_members = CASE
//                 WHEN NOT ($2 = ANY(muted_members))
//                 THEN array_append(muted_members, $2)
//                 ELSE muted_members
//             END,
//             updated_at = CURRENT_TIMESTAMP
//          WHERE room_uid = $1
//          RETURNING *`,
//         [room_uid, String(target_user_id)]
//     );

//     if (roomResult.rows.length === 0) return null;

//     await pool.query(
//         `UPDATE room_members
//          SET mic_allowed = FALSE, updated_at = CURRENT_TIMESTAMP
//          WHERE room_uid = $1 AND user_id = $2`,
//         [room_uid, target_user_id]
//     );

//     return roomResult.rows[0];
// };


// // =====================================================
// // 14. UNMUTE MEMBER
// // =====================================================
// const unmuteMember = async (room_uid, target_user_id) => {
//     const roomResult = await pool.query(
//         `UPDATE rooms
//          SET
//             muted_members = array_remove(muted_members, $2),
//             updated_at = CURRENT_TIMESTAMP
//          WHERE room_uid = $1
//          RETURNING *`,
//         [room_uid, String(target_user_id)]
//     );

//     if (roomResult.rows.length === 0) return null;

//     await pool.query(
//         `UPDATE room_members
//          SET mic_allowed = TRUE, updated_at = CURRENT_TIMESTAMP
//          WHERE room_uid = $1 AND user_id = $2`,
//         [room_uid, target_user_id]
//     );

//     return roomResult.rows[0];
// };


// // =====================================================
// // 15. MUTE SEATS
// // =====================================================
// const muteSeats = async (room_uid, seat_no) => {
//     const roomResult = await pool.query(
//         `UPDATE rooms
//          SET
//             muted_seats = CASE
//                 WHEN NOT ($2::INT = ANY(muted_seats))
//                 THEN array_append(muted_seats, $2::INT)
//                 ELSE muted_seats
//             END,
//             updated_at = CURRENT_TIMESTAMP
//          WHERE room_uid = $1 AND $2::INT = ANY(seats)
//          RETURNING *`,
//         [room_uid, seat_no]
//     );

//     if (roomResult.rows.length === 0) return null;

//     await pool.query(
//         `UPDATE room_members
//          SET mic_allowed = FALSE, updated_at = CURRENT_TIMESTAMP
//          WHERE room_uid = $1 AND seat_no = $2`,
//         [room_uid, seat_no]
//     );

//     return roomResult.rows[0];
// };


// // =====================================================
// // 16. UNMUTE SEATS
// // =====================================================
// const unmuteSeats = async (room_uid, seat_no) => {
//     const roomResult = await pool.query(
//         `UPDATE rooms
//          SET
//             muted_seats = array_remove(muted_seats, $2::INT),
//             updated_at = CURRENT_TIMESTAMP
//          WHERE room_uid = $1 AND $2::INT = ANY(seats)
//          RETURNING *`,
//         [room_uid, seat_no]
//     );

//     if (roomResult.rows.length === 0) return null;

//     await pool.query(
//         `UPDATE room_members
//          SET mic_allowed = TRUE, updated_at = CURRENT_TIMESTAMP
//          WHERE room_uid = $1 AND seat_no = $2`,
//         [room_uid, seat_no]
//     );

//     return roomResult.rows[0];
// };


// // =====================================================
// // 17. MAKE GROUP LEADER
// // =====================================================
// const makeGroupLeader = async (room_uid, target_user_id) => {
//     const result = await pool.query(
//         `UPDATE room_members
//          SET group_role = 'group_leader', updated_at = CURRENT_TIMESTAMP
//          WHERE room_uid = $1 AND user_id = $2
//          RETURNING *`,
//         [room_uid, target_user_id]
//     );
//     return result.rows[0] || null;
// };


// // =====================================================
// // 18. KICK OUT MEMBER FROM SEAT
// // =====================================================
// const kickOutMemberSeat = async (room_uid, target_user_id) => {
//     const memberCheck = await pool.query(
//         `SELECT seat_no FROM room_members WHERE room_uid = $1 AND user_id = $2`,
//         [room_uid, target_user_id]
//     );

//     if (memberCheck.rows.length === 0) return { error: "NOT_MEMBER" };

//     const freedSeat = memberCheck.rows[0].seat_no;
//     if (freedSeat === null) return { error: "NO_SEAT" };

//     const updatedMember = await pool.query(
//         `UPDATE room_members
//          SET seat_no = NULL, mic_allowed = FALSE, updated_at = CURRENT_TIMESTAMP
//          WHERE room_uid = $1 AND user_id = $2
//          RETURNING *`,
//         [room_uid, target_user_id]
//     );

//     const updatedRoom = await pool.query(
//         `UPDATE rooms
//          SET
//             available_seats = CASE
//                 WHEN NOT ($2::INT = ANY(available_seats))
//                     AND NOT ($2::INT = ANY(locked_seats))
//                 THEN array_append(available_seats, $2::INT)
//                 ELSE available_seats
//             END,
//             updated_at = CURRENT_TIMESTAMP
//          WHERE room_uid = $1
//          RETURNING *`,
//         [room_uid, freedSeat]
//     );

//     return {
//         freedSeat,
//         member: updatedMember.rows[0],
//         room: updatedRoom.rows[0]
//     };
// };


// module.exports = {
//     getRequesterRoles,
//     createRoom,
//     getAllRooms,
//     updateRoom,
//     deleteRoom,
//     addRoomMembers,
//     removeRoomMembers,
//     getMyRooms,
//     getAllAvailableSeats,
//     addSeats,
//     takeSeat,
//     lockSeat,
//     unlockSeat,
//     muteMember,
//     unmuteMember,
//     muteSeats,
//     unmuteSeats,
//     makeGroupLeader,
//     kickOutMemberSeat
// };







const crypto = require("crypto");
const pool = require("../../config/connection");

// =====================================================
// CREATE ROOMS & ROOM_MEMBERS TABLES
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
                room_password VARCHAR(255) DEFAULT NULL,
                members TEXT[] DEFAULT '{}',
                total_seats INT DEFAULT 0,
                seats INT[] DEFAULT '{}',
                locked_seats INT[] DEFAULT '{}',
                available_seats INT[] DEFAULT '{}',
                muted_members TEXT[] DEFAULT '{}',
                muted_seats INT[] DEFAULT '{}',
                is_active BOOLEAN DEFAULT TRUE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            );
        `);

        await pool.query(`
            ALTER TABLE rooms
                ADD COLUMN IF NOT EXISTS room_password VARCHAR(255) DEFAULT NULL,
                ADD COLUMN IF NOT EXISTS total_seats INT DEFAULT 0,
                ADD COLUMN IF NOT EXISTS seats INT[] DEFAULT '{}',
                ADD COLUMN IF NOT EXISTS locked_seats INT[] DEFAULT '{}',
                ADD COLUMN IF NOT EXISTS available_seats INT[] DEFAULT '{}',
                ADD COLUMN IF NOT EXISTS muted_members TEXT[] DEFAULT '{}',
                ADD COLUMN IF NOT EXISTS muted_seats INT[] DEFAULT '{}';
        `);

        await pool.query(`
            CREATE TABLE IF NOT EXISTS room_members (
                id SERIAL PRIMARY KEY,
                room_member_uid VARCHAR(50) UNIQUE NOT NULL,
                room_uid VARCHAR(50) NOT NULL,
                user_id INT NOT NULL,
                mic_allowed BOOLEAN DEFAULT FALSE,
                group_role VARCHAR(30) DEFAULT 'member'
                    CHECK (group_role IN ('group_leader', 'member')),
                seat_no INT DEFAULT NULL,
                joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                UNIQUE (room_uid, user_id),
                FOREIGN KEY (room_uid) REFERENCES rooms(room_uid) ON DELETE CASCADE,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            );
        `);

        console.log("Rooms and room_members tables ready");
    } catch (err) {
        console.error("Error creating room tables:", err.message);
    }
})();


// =====================================================
// HELPER: CHECK REQUESTER ROLES
// =====================================================
const getRequesterRoles = async (room_uid, requester_id) => {
    const roomRes = await pool.query(
        `SELECT user_id, room_role FROM rooms WHERE room_uid = $1`,
        [room_uid]
    );

    if (roomRes.rows.length === 0) {
        return { roomExists: false, isSpecialMember: false, isGroupLeader: false };
    }

    const room = roomRes.rows[0];
    const isSpecialMember =
        room.room_role === "special_members" &&
        String(room.user_id) === String(requester_id);

    const memberRes = await pool.query(
        `SELECT group_role FROM room_members WHERE room_uid = $1 AND user_id = $2`,
        [room_uid, requester_id]
    );

    const isGroupLeader =
        memberRes.rows.length > 0 && memberRes.rows[0].group_role === "group_leader";

    return { roomExists: true, isSpecialMember, isGroupLeader };
};


// =====================================================
// 1. CREATE ROOM (Auto-adds creator as group_leader)
// =====================================================
const createRoom = async ({
    room_uid,
    user_id,
    room_name,
    room_role,
    room_level,
    room_password = null,
    total_seats = 12,
    seats,
    available_seats
}) => {
    const result = await pool.query(
        `INSERT INTO rooms
            (room_uid, user_id, room_name, room_role, room_level, room_password, members, total_seats, seats, available_seats)
         VALUES ($1, $2, $3, $4, $5, $6, ARRAY[$7], $8, $9, $10)
         RETURNING *`,
        [
            room_uid,
            user_id,
            room_name,
            room_role,
            room_level,
            room_password,
            String(user_id),
            total_seats,
            seats,
            available_seats
        ]
    );

    const creatorMemberUid = `RM-${crypto.randomBytes(4).toString("hex")}`;
    await pool.query(
        `INSERT INTO room_members
            (room_member_uid, room_uid, user_id, mic_allowed, group_role, seat_no)
         VALUES ($1, $2, $3, TRUE, 'group_leader', NULL)
         ON CONFLICT (room_uid, user_id) DO NOTHING`,
        [creatorMemberUid, room_uid, user_id]
    );

    return result.rows[0];
};


// // =====================================================
// // 2. GET ALL ROOMS
// // =====================================================
// const getAllRooms = async () => {
//     const result = await pool.query(
//         `SELECT * FROM rooms ORDER BY created_at DESC`
//     );
//     return result.rows;
// };

// =====================================================
// 2. GET ALL ROOMS (WITH OWNER NAME & UID)
// =====================================================
const getAllRooms = async () => {
    const result = await pool.query(
        `SELECT
            r.*,
            u.name AS owner_name,
            u.user_uid AS owner_uid,
            u.profile_image AS owner_profile_image
         FROM rooms r
         LEFT JOIN users u ON u.id = r.user_id
         ORDER BY r.created_at DESC`
    );
    return result.rows;
};

// =====================================================
// 3. UPDATE ROOM
// =====================================================
const updateRoom = async (room_uid, { room_name, room_role, room_level, is_active }) => {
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
        [room_name ?? null, room_role ?? null, room_level ?? null, is_active ?? null, room_uid]
    );
    return result.rows[0] || null;
};


// =====================================================
// 4. DELETE ROOM
// =====================================================
const deleteRoom = async (room_uid) => {
    const result = await pool.query(
        `DELETE FROM rooms WHERE room_uid = $1 RETURNING *`,
        [room_uid]
    );
    return result.rows[0] || null;
};


// =====================================================
// 5. ADD ROOM MEMBERS (Updates available_seats if seat_no passed)
// =====================================================
const addRoomMembers = async ({
    room_uid,
    room_member_uid,
    user_id,
    group_role = "member",
    mic_allowed = false,
    seat_no = null
}) => {
    const roomCheck = await pool.query(
        `SELECT available_seats, locked_seats FROM rooms WHERE room_uid = $1`,
        [room_uid]
    );
    if (roomCheck.rows.length === 0) return null;

    let allocatedSeat = null;
    if (seat_no !== null && seat_no !== undefined) {
        const seatNum = parseInt(seat_no, 10);
        const { available_seats, locked_seats } = roomCheck.rows[0];
        if (locked_seats.includes(seatNum) || !available_seats.includes(seatNum)) {
            return { error: "SEAT_UNAVAILABLE" };
        }
        allocatedSeat = seatNum;
    }

    const roomResult = await pool.query(
        `UPDATE rooms
         SET
            members = CASE
                WHEN NOT ($2 = ANY(members)) THEN array_append(members, $2)
                ELSE members
            END,
            available_seats = CASE
                WHEN $3::INT IS NOT NULL THEN array_remove(available_seats, $3::INT)
                ELSE available_seats
            END,
            updated_at = CURRENT_TIMESTAMP
         WHERE room_uid = $1
         RETURNING *`,
        [room_uid, String(user_id), allocatedSeat]
    );

    const memberResult = await pool.query(
        `INSERT INTO room_members
            (room_member_uid, room_uid, user_id, mic_allowed, group_role, seat_no)
         VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT (room_uid, user_id) DO NOTHING
         RETURNING *`,
        [room_member_uid, room_uid, user_id, mic_allowed, group_role, allocatedSeat]
    );

    return {
        room: roomResult.rows[0],
        member: memberResult.rows[0] || null
    };
};


// =====================================================
// 6. REMOVE ROOM MEMBERS
// =====================================================
const removeRoomMembers = async (room_uid, user_id) => {
    const memberRes = await pool.query(
        `DELETE FROM room_members
         WHERE room_uid = $1 AND user_id = $2
         RETURNING seat_no`,
        [room_uid, user_id]
    );

    const freedSeat = memberRes.rows[0]?.seat_no ?? null;

    const result = await pool.query(
        `UPDATE rooms
         SET
            members = array_remove(members, $2),
            muted_members = array_remove(muted_members, $2),
            available_seats = CASE
                WHEN $3::INT IS NOT NULL
                    AND NOT ($3::INT = ANY(available_seats))
                    AND NOT ($3::INT = ANY(locked_seats))
                THEN array_append(available_seats, $3::INT)
                ELSE available_seats
            END,
            updated_at = CURRENT_TIMESTAMP
         WHERE room_uid = $1
         RETURNING *`,
        [room_uid, String(user_id), freedSeat]
    );

    return result.rows[0] || null;
};


// =====================================================
// 7. GET MY ROOMS
// =====================================================
const getMyRooms = async (user_id) => {
    const result = await pool.query(
        `SELECT * FROM rooms WHERE user_id = $1 OR $1::text = ANY(members) ORDER BY created_at DESC`,
        [user_id]
    );
    return result.rows;
};


// =====================================================
// 8. GET ALL AVAILABLE SEATS
// =====================================================
const getAllAvailableSeats = async (room_uid) => {
    const result = await pool.query(
        `SELECT room_uid, total_seats, seats, available_seats, locked_seats, muted_seats
         FROM rooms
         WHERE room_uid = $1`,
        [room_uid]
    );
    return result.rows[0] || null;
};


// =====================================================
// 9. ADD SEATS
// =====================================================
const addSeats = async (room_uid, count) => {
    const currentRoom = await pool.query(
        `SELECT total_seats FROM rooms WHERE room_uid = $1`,
        [room_uid]
    );

    if (currentRoom.rows.length === 0) return null;

    const currentTotal = currentRoom.rows[0].total_seats || 0;
    const newSeats = Array.from({ length: count }, (_, i) => currentTotal + i + 1);

    const result = await pool.query(
        `UPDATE rooms
         SET
            total_seats = total_seats + $2,
            seats = seats || $3::INT[],
            available_seats = available_seats || $3::INT[],
            updated_at = CURRENT_TIMESTAMP
         WHERE room_uid = $1
         RETURNING *`,
        [room_uid, count, newSeats]
    );

    return result.rows[0] || null;
};




//changes by kashiffffffff

// =====================================================
// 10. TAKE SEAT (Member claims an available seat)
// // =====================================================
// const takeSeat = async (room_uid, user_id, seat_no) => {
//     const memberCheck = await pool.query(
//         `SELECT seat_no FROM room_members WHERE room_uid = $1 AND user_id = $2`,
//         [room_uid, user_id]
//     );
//     if (memberCheck.rows.length === 0) return { error: "NOT_MEMBER" };

//     const oldSeat = memberCheck.rows[0].seat_no;

//     const roomCheck = await pool.query(
//         `SELECT available_seats, locked_seats, muted_seats, muted_members
//          FROM rooms WHERE room_uid = $1`,
//         [room_uid]
//     );
//     if (roomCheck.rows.length === 0) return { error: "ROOM_NOT_FOUND" };

//     const { available_seats, locked_seats, muted_seats, muted_members } = roomCheck.rows[0];
//     if (locked_seats.includes(seat_no) || !available_seats.includes(seat_no)) {
//         return { error: "SEAT_UNAVAILABLE" };
//     }

//     const isMuted =
//         muted_seats.includes(seat_no) || muted_members.includes(String(user_id));

//     const updatedMember = await pool.query(
//         `UPDATE room_members
//          SET seat_no = $3, mic_allowed = $4, updated_at = CURRENT_TIMESTAMP
//          WHERE room_uid = $1 AND user_id = $2
//          RETURNING *`,
//         [room_uid, user_id, seat_no, !isMuted]
//     );

//     const updatedRoom = await pool.query(
//         `UPDATE rooms
//          SET
//             available_seats = CASE
//                 WHEN $3::INT IS NOT NULL AND NOT ($3::INT = ANY(locked_seats))
//                 THEN array_append(array_remove(available_seats, $2::INT), $3::INT)
//                 ELSE array_remove(available_seats, $2::INT)
//             END,
//             updated_at = CURRENT_TIMESTAMP
//          WHERE room_uid = $1
//          RETURNING *`,
//         [room_uid, seat_no, oldSeat]
//     );

//     return {
//         member: updatedMember.rows[0],
//         room: updatedRoom.rows[0]
//     };
// };


// by kashiffff

// =====================================================
// 11. LOCK SEAT
// =====================================================


const takeSeat = async (room_uid, user_id, seat_no) => {
    const seatNum = parseInt(seat_no, 10);
    if (!seatNum || seatNum <= 0) return { error: "SEAT_UNAVAILABLE" };

    const memberCheck = await pool.query(
        `SELECT seat_no FROM room_members WHERE room_uid = $1 AND user_id = $2`,
        [room_uid, Number(user_id)]
    );
    if (memberCheck.rows.length === 0) return { error: "NOT_MEMBER" };

    const oldSeat = memberCheck.rows[0].seat_no;

    const roomCheck = await pool.query(
        `SELECT seats, available_seats, locked_seats, muted_seats, muted_members
         FROM rooms WHERE room_uid = $1`,
        [room_uid]
    );
    if (roomCheck.rows.length === 0) return { error: "ROOM_NOT_FOUND" };

    const { seats, available_seats, locked_seats, muted_seats, muted_members } = roomCheck.rows[0];

    // Check log taaki agar phir se fail ho to exact wajah dikh jaye
    console.log("TAKE SEAT CHECK:", { room_uid, seatNum, seats, available_seats, locked_seats });

    // if (!seats.includes(seatNum) || locked_seats.includes(seatNum) || !available_seats.includes(seatNum)) {
    if (seatNum < 1 || seatNum > 12 || locked_seats.includes(seatNum)) {
        return { error: "SEAT_UNAVAILABLE" };
    }

    const isMuted =
        muted_seats.includes(seatNum) || muted_members.includes(String(user_id));

    const updatedMember = await pool.query(
        `UPDATE room_members
         SET seat_no = $3, mic_allowed = $4, updated_at = CURRENT_TIMESTAMP
         WHERE room_uid = $1 AND user_id = $2
         RETURNING *`,
        [room_uid, Number(user_id), seatNum, !isMuted]
    );

    const updatedRoom = await pool.query(
        `UPDATE rooms
         SET
            available_seats = CASE
                WHEN $3::INT IS NOT NULL AND NOT ($3::INT = ANY(locked_seats))
                THEN array_append(array_remove(available_seats, $2::INT), $3::INT)
                ELSE array_remove(available_seats, $2::INT)
            END,
            updated_at = CURRENT_TIMESTAMP
         WHERE room_uid = $1
         RETURNING *`,
        [room_uid, seatNum, oldSeat]
    );

    return {
        member: updatedMember.rows[0],
        room: updatedRoom.rows[0]
    };
};



// const takeSeat = async (room_uid, user_id, seat_no) => {
//     const seatNum = parseInt(seat_no, 10);
//     if (!seatNum || seatNum <= 0) return { error: "SEAT_UNAVAILABLE" };

//     const memberCheck = await pool.query(
//         `SELECT seat_no FROM room_members WHERE room_uid = $1 AND user_id = $2`,
//         [room_uid, Number(user_id)]
//     );
//     if (memberCheck.rows.length === 0) return { error: "NOT_MEMBER" };

//     const oldSeat = memberCheck.rows[0].seat_no;

//     const roomCheck = await pool.query(
//         `SELECT seats, available_seats, locked_seats, muted_seats, muted_members
//          FROM rooms WHERE room_uid = $1`,
//         [room_uid]
//     );
//     if (roomCheck.rows.length === 0) return { error: "ROOM_NOT_FOUND" };

//     const { seats, available_seats, locked_seats, muted_seats, muted_members } = roomCheck.rows[0];

//     if (!seats.includes(seatNum) || locked_seats.includes(seatNum) || !available_seats.includes(seatNum)) {
//         return { error: "SEAT_UNAVAILABLE" };
//     }

//     const isMuted =
//         muted_seats.includes(seatNum) || muted_members.includes(String(user_id));

//     const updatedMember = await pool.query(
//         `UPDATE room_members
//          SET seat_no = $3, mic_allowed = $4, updated_at = CURRENT_TIMESTAMP
//          WHERE room_uid = $1 AND user_id = $2
//          RETURNING *`,
//         [room_uid, Number(user_id), seatNum, !isMuted]
//     );

//     const updatedRoom = await pool.query(
//         `UPDATE rooms
//          SET
//             available_seats = CASE
//                 WHEN $3::INT IS NOT NULL AND NOT ($3::INT = ANY(locked_seats))
//                 THEN array_append(array_remove(available_seats, $2::INT), $3::INT)
//                 ELSE array_remove(available_seats, $2::INT)
//             END,
//             updated_at = CURRENT_TIMESTAMP
//          WHERE room_uid = $1
//          RETURNING *`,
//         [room_uid, seatNum, oldSeat]
//     );

//     return {
//         member: updatedMember.rows[0],
//         room: updatedRoom.rows[0]
//     };
// };





//ghazi added: auto-register seat 1..12 if missing in rooms.seats so lock never returns 400
const lockSeat = async (room_uid, seat_no) => {
    const result = await pool.query(
        `UPDATE rooms
         SET
            seats = CASE                                                -- //ghazi added
                WHEN $2::INT BETWEEN 1 AND 12 AND NOT ($2::INT = ANY(seats))
                THEN array_append(seats, $2::INT)
                ELSE seats
            END,
            locked_seats = CASE
                WHEN NOT ($2::INT = ANY(locked_seats))
                THEN array_append(locked_seats, $2::INT)
                ELSE locked_seats
            END,
            available_seats = array_remove(available_seats, $2::INT),
            updated_at = CURRENT_TIMESTAMP
         WHERE room_uid = $1 AND ($2::INT = ANY(seats) OR $2::INT BETWEEN 1 AND 12) -- //ghazi added
         RETURNING *`,
        [room_uid, seat_no]
    );

    return result.rows[0] || null;
};


// =====================================================
// 12. UNLOCK SEAT
// =====================================================
//ghazi added: auto-register seat 1..12 if missing in rooms.seats so unlock never returns 400
const unlockSeat = async (room_uid, seat_no) => {
    const occupiedRes = await pool.query(
        `SELECT id FROM room_members WHERE room_uid = $1 AND seat_no = $2`,
        [room_uid, seat_no]
    );
    const isOccupied = occupiedRes.rows.length > 0;

    const result = await pool.query(
        `UPDATE rooms
         SET
            seats = CASE                                                -- //ghazi added
                WHEN $2::INT BETWEEN 1 AND 12 AND NOT ($2::INT = ANY(seats))
                THEN array_append(seats, $2::INT)
                ELSE seats
            END,
            locked_seats = array_remove(locked_seats, $2::INT),
            available_seats = CASE
                WHEN $3::BOOLEAN = FALSE AND NOT ($2::INT = ANY(available_seats))
                THEN array_append(available_seats, $2::INT)
                ELSE available_seats
            END,
            updated_at = CURRENT_TIMESTAMP
         WHERE room_uid = $1 AND ($2::INT = ANY(seats) OR $2::INT BETWEEN 1 AND 12) -- //ghazi added
         RETURNING *`,
        [room_uid, seat_no, isOccupied]
    );

    return result.rows[0] || null;
};


// =====================================================
// 13. MUTE MEMBER
// =====================================================
const muteMember = async (room_uid, target_user_id) => {
    const roomResult = await pool.query(
        `UPDATE rooms
         SET
            muted_members = CASE
                WHEN NOT ($2 = ANY(muted_members))
                THEN array_append(muted_members, $2)
                ELSE muted_members
            END,
            updated_at = CURRENT_TIMESTAMP
         WHERE room_uid = $1
         RETURNING *`,
        [room_uid, String(target_user_id)]
    );

    if (roomResult.rows.length === 0) return null;

    await pool.query(
        `UPDATE room_members
         SET mic_allowed = FALSE, updated_at = CURRENT_TIMESTAMP
         WHERE room_uid = $1 AND user_id = $2`,
        [room_uid, target_user_id]
    );

    return roomResult.rows[0];
};


// =====================================================
// 14. UNMUTE MEMBER
// =====================================================
const unmuteMember = async (room_uid, target_user_id) => {
    const roomResult = await pool.query(
        `UPDATE rooms
         SET
            muted_members = array_remove(muted_members, $2),
            updated_at = CURRENT_TIMESTAMP
         WHERE room_uid = $1
         RETURNING *`,
        [room_uid, String(target_user_id)]
    );

    if (roomResult.rows.length === 0) return null;

    await pool.query(
        `UPDATE room_members
         SET mic_allowed = TRUE, updated_at = CURRENT_TIMESTAMP
         WHERE room_uid = $1 AND user_id = $2`,
        [room_uid, target_user_id]
    );

    return roomResult.rows[0];
};


// =====================================================
// 15. MUTE SEATS
// =====================================================
//ghazi added: auto-register seat 1..12 if missing in rooms.seats so mute never returns 400
const muteSeats = async (room_uid, seat_no) => {
    const roomResult = await pool.query(
        `UPDATE rooms
         SET
            seats = CASE                                                -- //ghazi added
                WHEN $2::INT BETWEEN 1 AND 12 AND NOT ($2::INT = ANY(seats))
                THEN array_append(seats, $2::INT)
                ELSE seats
            END,
            muted_seats = CASE
                WHEN NOT ($2::INT = ANY(muted_seats))
                THEN array_append(muted_seats, $2::INT)
                ELSE muted_seats
            END,
            updated_at = CURRENT_TIMESTAMP
         WHERE room_uid = $1 AND ($2::INT = ANY(seats) OR $2::INT BETWEEN 1 AND 12) -- //ghazi added
         RETURNING *`,
        [room_uid, seat_no]
    );

    if (roomResult.rows.length === 0) return null;

    await pool.query(
        `UPDATE room_members
         SET mic_allowed = FALSE, updated_at = CURRENT_TIMESTAMP
         WHERE room_uid = $1 AND seat_no = $2`,
        [room_uid, seat_no]
    );

    return roomResult.rows[0];
};


// =====================================================
// 16. UNMUTE SEATS
// =====================================================
//ghazi added: auto-register seat 1..12 if missing in rooms.seats so unmute never returns 400
const unmuteSeats = async (room_uid, seat_no) => {
    const roomResult = await pool.query(
        `UPDATE rooms
         SET
            seats = CASE                                                -- //ghazi added
                WHEN $2::INT BETWEEN 1 AND 12 AND NOT ($2::INT = ANY(seats))
                THEN array_append(seats, $2::INT)
                ELSE seats
            END,
            muted_seats = array_remove(muted_seats, $2::INT),
            updated_at = CURRENT_TIMESTAMP
         WHERE room_uid = $1 AND ($2::INT = ANY(seats) OR $2::INT BETWEEN 1 AND 12) -- //ghazi added
         RETURNING *`,
        [room_uid, seat_no]
    );

    if (roomResult.rows.length === 0) return null;

    await pool.query(
        `UPDATE room_members
         SET mic_allowed = TRUE, updated_at = CURRENT_TIMESTAMP
         WHERE room_uid = $1 AND seat_no = $2`,
        [room_uid, seat_no]
    );

    return roomResult.rows[0];
};


// =====================================================
// 17. MAKE GROUP LEADER
// =====================================================
const makeGroupLeader = async (room_uid, target_user_id) => {
    const result = await pool.query(
        `UPDATE room_members
         SET group_role = 'group_leader', updated_at = CURRENT_TIMESTAMP
         WHERE room_uid = $1 AND user_id = $2
         RETURNING *`,
        [room_uid, target_user_id]
    );
    return result.rows[0] || null;
};


// =====================================================
// 18. KICK OUT MEMBER FROM SEAT
// =====================================================
const kickOutMemberSeat = async (room_uid, target_user_id) => {
    const memberCheck = await pool.query(
        `SELECT seat_no FROM room_members WHERE room_uid = $1 AND user_id = $2`,
        [room_uid, target_user_id]
    );

    if (memberCheck.rows.length === 0) return { error: "NOT_MEMBER" };

    const freedSeat = memberCheck.rows[0].seat_no;
    if (freedSeat === null) return { error: "NO_SEAT" };

    const updatedMember = await pool.query(
        `UPDATE room_members
         SET seat_no = NULL, mic_allowed = FALSE, updated_at = CURRENT_TIMESTAMP
         WHERE room_uid = $1 AND user_id = $2
         RETURNING *`,
        [room_uid, target_user_id]
    );

    const updatedRoom = await pool.query(
        `UPDATE rooms
         SET
            available_seats = CASE
                WHEN NOT ($2::INT = ANY(available_seats))
                    AND NOT ($2::INT = ANY(locked_seats))
                THEN array_append(available_seats, $2::INT)
                ELSE available_seats
            END,
            updated_at = CURRENT_TIMESTAMP
         WHERE room_uid = $1
         RETURNING *`,
        [room_uid, freedSeat]
    );

    return {
        freedSeat,
        member: updatedMember.rows[0],
        room: updatedRoom.rows[0]
    };
};


// =====================================================
// 19. CREATE / UPDATE ROOM PASSWORD (Pass null to remove)
// =====================================================
const setRoomPassword = async (room_uid, room_password) => {
    const result = await pool.query(
        `UPDATE rooms
         SET
            room_password = $2,
            updated_at = CURRENT_TIMESTAMP
         WHERE room_uid = $1
         RETURNING id, room_uid, room_name, room_password, updated_at`,
        [room_uid, room_password ?? null]
    );
    return result.rows[0] || null;
};


// =====================================================
// 20. GET ROOM PASSWORD
// =====================================================
const getRoomPassword = async (room_uid) => {
    const result = await pool.query(
        `SELECT id, room_uid, user_id, room_name, room_password
         FROM rooms
         WHERE room_uid = $1
         LIMIT 1`,
        [room_uid]
    );
    return result.rows[0] || null;
};

// ghazi: minor changes for making the seat assignment work
const takeRoomSeat = async (room_uid, user_id, seat_number) => {
    // Clear user from any previous seat, then assign to seat_number if unlocked & empty
    await pool.query(
        `UPDATE room_seats SET user_id = NULL WHERE room_uid = $1 AND user_id = $2`,
        [room_uid, user_id]
    );
    const result = await pool.query(
        `UPDATE room_seats SET user_id = $2
     WHERE room_uid = $1 AND seat_number = $3 AND is_locked = false AND user_id IS NULL
     RETURNING *`,
        [room_uid, user_id, seat_number]
    );
    return result.rows[0] || null;
};

// =====================================================
// 21. ADMIN: CHANGE ROOM ROLE ('members' | 'special_members')
// =====================================================
const adminChangeRoomRole = async (room_uid, room_role) => {
    const allowedRoles = ["members", "special_members"];
    if (!allowedRoles.includes(room_role)) {
        throw new Error("Invalid room_role. Allowed: 'members', 'special_members'");
    }

    const result = await pool.query(
        `UPDATE rooms
         SET
            room_role = $1,
            updated_at = CURRENT_TIMESTAMP
         WHERE room_uid = $2
         RETURNING *`,
        [room_role, room_uid]
    );

    if (!result.rows[0]) return null;

    // Fetch updated room along with owner name
    const roomWithOwner = await pool.query(
        `SELECT
            r.*,
            u.name AS owner_name,
            u.user_uid AS owner_uid
         FROM rooms r
         LEFT JOIN users u ON u.id = r.user_id
         WHERE r.room_uid = $1
         LIMIT 1`,
        [room_uid]
    );

    return roomWithOwner.rows[0];
};

// module.exports = {
//     getRequesterRoles,
//     createRoom,
//     getAllRooms,
//     updateRoom,
//     deleteRoom,
//     addRoomMembers,
//     removeRoomMembers,
//     getMyRooms,
//     getAllAvailableSeats,
//     addSeats,
//     takeSeat,
//     lockSeat,
//     unlockSeat,
//     muteMember,
//     unmuteMember,
//     muteSeats,
//     unmuteSeats,
//     makeGroupLeader,
//     kickOutMemberSeat,
//     setRoomPassword,
//     getRoomPassword,
//     takeRoomSeat
// };

// Remove takeRoomSeat completely from roomModule.js and keep only:
module.exports = {
    getRequesterRoles,
    createRoom,
    getAllRooms,
    updateRoom,
    deleteRoom,
    addRoomMembers,
    removeRoomMembers,
    getMyRooms,
    getAllAvailableSeats,
    addSeats,
    takeSeat,
    lockSeat,
    unlockSeat,
    muteMember,
    unmuteMember,
    muteSeats,
    unmuteSeats,
    makeGroupLeader,
    kickOutMemberSeat,
    setRoomPassword,
    getRoomPassword,
    adminChangeRoomRole
};