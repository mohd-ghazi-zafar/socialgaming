// // // controller/roomController.js
// // const crypto = require("crypto");
// // const {
// //     createRoom,
// //     getAllRooms,
// //     updateRoom,
// //     deleteRoom,
// //     addRoomMembers,
// //     removeRoomMembers,
// //     getMyRooms
// // } = require("../../module/Room/roomModule");

// // // Helper: Generate Unique Room ID (e.g., ROOM-482910)
// // const generateRoomUid = () => {
// //     const randomDigits = crypto.randomInt(100000, 999999);
// //     return `ROOM-${randomDigits}`;
// // };

// // // // Helper: Map JWT role ('user' / 'admin' or 'members' / 'special_members') to valid DB room_role
// // // const getRoomRoleFromJwt = (user) => {
// // //     const allowedRoles = ["members", "special_members"];
// // //     const jwtRole = user?.room_role || user?.role;
// // //     if (allowedRoles.includes(jwtRole)) {
// // //         return jwtRole;
// // //     }
// // //     return jwtRole === "admin" ? "special_members" : "members";
// // // };


// // // =====================================================
// // // 1. CREATE ROOM
// // // POST /api/rooms
// // // =====================================================
// // const addRoom = async (req, res) => {
// //     try {
// //         req.body.room_uid = req.body.room_uid || generateRoomUid();
// //         req.body.user_id = req.user.id;
// //         req.body.room_role = req.user.role

// //         return await createRoom(req, res);
// //     } catch (err) {
// //         console.error("addRoom error:", err.message);
// //         return res.status(500).json({
// //             success: false,
// //             message: "Server error",
// //             error: err.message
// //         });
// //     }
// // };


// // // =====================================================
// // // 2. GET ALL ROOMS
// // // GET /api/rooms
// // // =====================================================
// // const viewAllRooms = async (req, res) => {
// //     try {
// //         return await getAllRooms(req, res);
// //     } catch (err) {
// //         console.error("viewAllRooms error:", err.message);
// //         return res.status(500).json({
// //             success: false,
// //             message: "Server error",
// //             error: err.message
// //         });
// //     }
// // };


// // // =====================================================
// // // 3. UPDATE ROOM
// // // PUT /api/rooms/:room_uid
// // // =====================================================
// // const editRoom = async (req, res) => {
// //     try {
// //         if (req.body.room_role !== undefined) {
// //            req.body.room_role = req.user.role;
// //         }

// //         return await updateRoom(req, res);
// //     } catch (err) {
// //         console.error("editRoom error:", err.message);
// //         return res.status(500).json({
// //             success: false,
// //             message: "Server error",
// //             error: err.message
// //         });
// //     }
// // };


// // // =====================================================
// // // 4. DELETE ROOM
// // // DELETE /api/rooms/:room_uid
// // // =====================================================
// // const removeRoom = async (req, res) => {
// //     try {
// //         return await deleteRoom(req, res);
// //     } catch (err) {
// //         console.error("removeRoom error:", err.message);
// //         return res.status(500).json({
// //             success: false,
// //             message: "Server error",
// //             error: err.message
// //         });
// //     }
// // };


// // // =====================================================
// // // 5. ADD ROOM MEMBER
// // // POST /api/rooms/:room_uid/members
// // // =====================================================
// // const addMember = async (req, res) => {
// //     try {
// //         req.body.user_id = req.body.user_id ?? req.user.id;
// //         return await addRoomMembers(req, res);
// //     } catch (err) {
// //         console.error("addMember error:", err.message);
// //         return res.status(500).json({
// //             success: false,
// //             message: "Server error",
// //             error: err.message
// //         });
// //     }
// // };


// // // =====================================================
// // // 6. REMOVE ROOM MEMBER
// // // DELETE /api/rooms/:room_uid/members
// // // =====================================================
// // const removeMember = async (req, res) => {
// //     try {
// //         req.body.user_id = req.body.user_id ?? req.params.userId ?? req.user.id;
// //         return await removeRoomMembers(req, res);
// //     } catch (err) {
// //         console.error("removeMember error:", err.message);
// //         return res.status(500).json({
// //             success: false,
// //             message: "Server error",
// //             error: err.message
// //         });
// //     }
// // };


// // // =====================================================
// // // 7. GET MY ROOMS (FROM JWT USER ID)
// // // GET /api/rooms/my-rooms
// // // =====================================================
// // const viewMyRooms = async (req, res) => {
// //     try {
// //         req.params.user_id = req.params.user_id || req.user.id;
// //         return await getMyRooms(req, res);
// //     } catch (err) {
// //         console.error("viewMyRooms error:", err.message);
// //         return res.status(500).json({
// //             success: false,
// //             message: "Server error",
// //             error: err.message
// //         });
// //     }
// // };


// // module.exports = {
// //     addRoom,
// //     viewAllRooms,
// //     editRoom,
// //     removeRoom,
// //     addMember,
// //     removeMember,
// //     viewMyRooms
// // };

// // controller/room/roomController.js
// const crypto = require("crypto");
// const {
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
// } = require("../../module/Room/roomModule");

// const generateRoomUid = () => `ROOM-${crypto.randomInt(100000, 999999)}-${new Date().getFullYear()}`;
// const generateRoomMemberUid = () => `RM-${crypto.randomBytes(4).toString("hex")}`;


// // 1. CREATE ROOM
// const createNewRoom = async (req, res) => {
//     try {
//         const userId = Number(req.user.id);
//         const { room_name, room_role, room_level, total_seats } = req.body;

//         if (!room_name || room_name.trim() === "") {
//             return res.status(400).json({ message: "Room name is required" });
//         }

//         const seatCount = Math.max(0, parseInt(total_seats, 10) || 0);
//         const seatsArray = Array.from({ length: seatCount }, (_, i) => i + 1);

//         const room = await createRoom({
//             room_uid: generateRoomUid(),
//             user_id: userId,
//             room_name: room_name.trim(),
//             room_role: room_role || "members",
//             room_level: room_level ?? 1,
//             total_seats: seatCount,
//             seats: seatsArray,
//             available_seats: seatsArray
//         });

//         const io = req.app.get("io");
//         if (io) io.emit("room_created", room);

//         return res.status(201).json({
//             message: "Room created successfully",
//             room
//         });
//     } catch (err) {
//         console.error("createNewRoom error:", err.message);
//         return res.status(500).json({ message: "Server error", error: err.message });
//     }
// };


// // 2. GET ALL ROOMS
// const viewAllRooms = async (req, res) => {
//     try {
//         const rooms = await getAllRooms();
//         return res.status(200).json({
//             message: "Rooms fetched successfully",
//             count: rooms.length,
//             rooms
//         });
//     } catch (err) {
//         console.error("viewAllRooms error:", err.message);
//         return res.status(500).json({ message: "Server error", error: err.message });
//     }
// };


// // 3. UPDATE ROOM
// const editRoom = async (req, res) => {
//     try {
//         const { room_uid } = req.params;
//         const { room_name, room_role, room_level, is_active } = req.body;

//         const updated = await updateRoom(room_uid, {
//             room_name: room_name ? room_name.trim() : null,
//             room_role,
//             room_level,
//             is_active
//         });

//         if (!updated) return res.status(404).json({ message: "Room not found" });

//         const io = req.app.get("io");
//         if (io) io.to(`room_${room_uid}`).emit("room_updated", updated);

//         return res.status(200).json({
//             message: "Room updated successfully",
//             room: updated
//         });
//     } catch (err) {
//         console.error("editRoom error:", err.message);
//         return res.status(500).json({ message: "Server error", error: err.message });
//     }
// };


// // 4. DELETE ROOM
// const removeRoom = async (req, res) => {
//     try {
//         const { room_uid } = req.params;

//         const deleted = await deleteRoom(room_uid);
//         if (!deleted) return res.status(404).json({ message: "Room not found" });

//         const io = req.app.get("io");
//         if (io) io.to(`room_${room_uid}`).emit("room_deleted", { room_uid });

//         return res.status(200).json({
//             message: "Room deleted successfully",
//             room: deleted
//         });
//     } catch (err) {
//         console.error("removeRoom error:", err.message);
//         return res.status(500).json({ message: "Server error", error: err.message });
//     }
// };


// // 5. ADD ROOM MEMBERS
// const addMemberToRoom = async (req, res) => {
//     try {
//         const { room_uid } = req.params;
//         const { user_id, group_role = "member", mic_allowed = false, seat_no = null } = req.body;

//         if (!user_id) {
//             return res.status(400).json({ message: "user_id is required" });
//         }

//         const result = await addRoomMembers({
//             room_uid,
//             room_member_uid: generateRoomMemberUid(),
//             user_id: Number(user_id),
//             group_role,
//             mic_allowed,
//             seat_no
//         });

//         if (!result) return res.status(404).json({ message: "Room not found" });

//         const io = req.app.get("io");
//         if (io) {
//             io.to(`room_${room_uid}`).emit("room_member_added", result);
//             io.to(`user_${user_id}`).emit("added_to_room", result.room);
//         }

//         return res.status(200).json({
//             message: "Member added successfully",
//             room: result.room,
//             member: result.member
//         });
//     } catch (err) {
//         console.error("addMemberToRoom error:", err.message);
//         return res.status(500).json({ message: "Server error", error: err.message });
//     }
// };


// // 6. REMOVE ROOM MEMBERS
// const removeMemberFromRoom = async (req, res) => {
//     try {
//         const { room_uid } = req.params;
//         const targetUserId = Number(req.params.userId || req.body.user_id);

//         if (!targetUserId) {
//             return res.status(400).json({ message: "user_id is required" });
//         }

//         const updatedRoom = await removeRoomMembers(room_uid, targetUserId);
//         if (!updatedRoom) return res.status(404).json({ message: "Room not found" });

//         const io = req.app.get("io");
//         if (io) {
//             io.to(`room_${room_uid}`).emit("room_member_removed", {
//                 room_uid,
//                 user_id: targetUserId,
//                 room: updatedRoom
//             });
//             io.to(`user_${targetUserId}`).emit("removed_from_room", { room_uid });
//         }

//         return res.status(200).json({
//             message: "Member removed successfully",
//             room: updatedRoom
//         });
//     } catch (err) {
//         console.error("removeMemberFromRoom error:", err.message);
//         return res.status(500).json({ message: "Server error", error: err.message });
//     }
// };


// // 7. GET MY ROOMS
// const viewMyRooms = async (req, res) => {
//     try {
//         const userId = Number(req.params.user_id || req.user.id);
//         const rooms = await getMyRooms(userId);

//         return res.status(200).json({
//             message: "My rooms fetched successfully",
//             count: rooms.length,
//             rooms
//         });
//     } catch (err) {
//         console.error("viewMyRooms error:", err.message);
//         return res.status(500).json({ message: "Server error", error: err.message });
//     }
// };


// // 8. GET ALL AVAILABLE SEATS
// const viewAvailableSeats = async (req, res) => {
//     try {
//         const { room_uid } = req.params;
//         const seatsData = await getAllAvailableSeats(room_uid);

//         if (!seatsData) return res.status(404).json({ message: "Room not found" });

//         return res.status(200).json({
//             message: "Available seats fetched successfully",
//             data: seatsData
//         });
//     } catch (err) {
//         console.error("viewAvailableSeats error:", err.message);
//         return res.status(500).json({ message: "Server error", error: err.message });
//     }
// };


// // 9. ADD SEATS (ONLY special_members)
// const addRoomSeats = async (req, res) => {
//     try {
//         const actorId = Number(req.user.id);
//         const { room_uid } = req.params;
//         const { seats_to_add } = req.body;

//         const count = parseInt(seats_to_add, 10);
//         if (!count || count <= 0) {
//             return res.status(400).json({ message: "A positive seats_to_add count is required" });
//         }

//         const { roomExists, isSpecialMember } = await getRequesterRoles(room_uid, actorId);
//         if (!roomExists) return res.status(404).json({ message: "Room not found" });
//         if (!isSpecialMember) {
//             return res.status(403).json({ message: "Only special_members can add seats" });
//         }

//         const updatedRoom = await addSeats(room_uid, count);

//         const io = req.app.get("io");
//         if (io) {
//             io.to(`room_${room_uid}`).emit("seats_added", {
//                 room_uid,
//                 seats_added: count,
//                 room: updatedRoom
//             });
//         }

//         return res.status(200).json({
//             message: `${count} seat(s) added successfully`,
//             room: updatedRoom
//         });
//     } catch (err) {
//         console.error("addRoomSeats error:", err.message);
//         return res.status(500).json({ message: "Server error", error: err.message });
//     }
// };


// // 10. LOCK SEAT (ONLY group_leader)
// const lockRoomSeat = async (req, res) => {
//     try {
//         const actorId = Number(req.user.id);
//         const { room_uid } = req.params;
//         const { seat_no } = req.body;

//         if (seat_no === undefined || seat_no === null) {
//             return res.status(400).json({ message: "seat_no is required" });
//         }

//         const { roomExists, isGroupLeader } = await getRequesterRoles(room_uid, actorId);
//         if (!roomExists) return res.status(404).json({ message: "Room not found" });
//         if (!isGroupLeader) {
//             return res.status(403).json({ message: "Only group_leader can lock a seat" });
//         }

//         const seatNum = parseInt(seat_no, 10);
//         const updatedRoom = await lockSeat(room_uid, seatNum);
//         if (!updatedRoom) {
//             return res.status(400).json({ message: "Seat does not exist in this room" });
//         }

//         const io = req.app.get("io");
//         if (io) {
//             io.to(`room_${room_uid}`).emit("seat_locked", {
//                 room_uid,
//                 seat_no: seatNum,
//                 locked_seats: updatedRoom.locked_seats,
//                 available_seats: updatedRoom.available_seats
//             });
//         }

//         return res.status(200).json({
//             message: `Seat ${seatNum} locked successfully`,
//             room: updatedRoom
//         });
//     } catch (err) {
//         console.error("lockRoomSeat error:", err.message);
//         return res.status(500).json({ message: "Server error", error: err.message });
//     }
// };


// // 11. MUTE MEMBER (group_leader OR special_members)
// const muteRoomMember = async (req, res) => {
//     try {
//         const actorId = Number(req.user.id);
//         const { room_uid } = req.params;
//         const { target_user_id } = req.body;

//         if (!target_user_id) {
//             return res.status(400).json({ message: "target_user_id is required" });
//         }

//         const { roomExists, isSpecialMember, isGroupLeader } = await getRequesterRoles(room_uid, actorId);
//         if (!roomExists) return res.status(404).json({ message: "Room not found" });
//         if (!isSpecialMember && !isGroupLeader) {
//             return res.status(403).json({ message: "Only group_leader or special_members can mute a member" });
//         }

//         const updatedRoom = await muteMember(room_uid, Number(target_user_id));

//         const io = req.app.get("io");
//         if (io) {
//             io.to(`room_${room_uid}`).emit("member_muted", {
//                 room_uid,
//                 user_id: Number(target_user_id),
//                 muted_members: updatedRoom.muted_members
//             });
//         }

//         return res.status(200).json({
//             message: "Member muted successfully",
//             room: updatedRoom
//         });
//     } catch (err) {
//         console.error("muteRoomMember error:", err.message);
//         return res.status(500).json({ message: "Server error", error: err.message });
//     }
// };


// // 12. MUTE SEATS (group_leader OR special_members)
// const muteRoomSeat = async (req, res) => {
//     try {
//         const actorId = Number(req.user.id);
//         const { room_uid } = req.params;
//         const { seat_no } = req.body;

//         if (seat_no === undefined || seat_no === null) {
//             return res.status(400).json({ message: "seat_no is required" });
//         }

//         const { roomExists, isSpecialMember, isGroupLeader } = await getRequesterRoles(room_uid, actorId);
//         if (!roomExists) return res.status(404).json({ message: "Room not found" });
//         if (!isSpecialMember && !isGroupLeader) {
//             return res.status(403).json({ message: "Only group_leader or special_members can mute a seat" });
//         }

//         const seatNum = parseInt(seat_no, 10);
//         const updatedRoom = await muteSeats(room_uid, seatNum);
//         if (!updatedRoom) {
//             return res.status(400).json({ message: "Seat does not exist in this room" });
//         }

//         const io = req.app.get("io");
//         if (io) {
//             io.to(`room_${room_uid}`).emit("seat_muted", {
//                 room_uid,
//                 seat_no: seatNum,
//                 muted_seats: updatedRoom.muted_seats
//             });
//         }

//         return res.status(200).json({
//             message: `Seat ${seatNum} muted successfully`,
//             room: updatedRoom
//         });
//     } catch (err) {
//         console.error("muteRoomSeat error:", err.message);
//         return res.status(500).json({ message: "Server error", error: err.message });
//     }
// };


// // 13. MAKE GROUP LEADER (ONLY special_members)
// const assignGroupLeader = async (req, res) => {
//     try {
//         const actorId = Number(req.user.id);
//         const { room_uid } = req.params;
//         const { target_user_id } = req.body;

//         if (!target_user_id) {
//             return res.status(400).json({ message: "target_user_id is required" });
//         }

//         const { roomExists, isSpecialMember } = await getRequesterRoles(room_uid, actorId);
//         if (!roomExists) return res.status(404).json({ message: "Room not found" });
//         if (!isSpecialMember) {
//             return res.status(403).json({ message: "Only special_members can assign a group_leader" });
//         }

//         const updatedMember = await makeGroupLeader(room_uid, Number(target_user_id));
//         if (!updatedMember) {
//             return res.status(404).json({ message: "Target user is not a member of this room" });
//         }

//         const io = req.app.get("io");
//         if (io) {
//             io.to(`room_${room_uid}`).emit("group_leader_assigned", {
//                 room_uid,
//                 user_id: Number(target_user_id),
//                 group_role: "group_leader"
//             });
//         }

//         return res.status(200).json({
//             message: "Member promoted to group_leader successfully",
//             member: updatedMember
//         });
//     } catch (err) {
//         console.error("assignGroupLeader error:", err.message);
//         return res.status(500).json({ message: "Server error", error: err.message });
//     }
// };


// // 14. KICK OUT MEMBER FROM SEAT (special_members OR group_leader)
// const kickMemberFromSeat = async (req, res) => {
//     try {
//         const actorId = Number(req.user.id);
//         const { room_uid } = req.params;
//         const { target_user_id } = req.body;

//         if (!target_user_id) {
//             return res.status(400).json({ message: "target_user_id is required" });
//         }

//         const { roomExists, isSpecialMember, isGroupLeader } = await getRequesterRoles(room_uid, actorId);
//         if (!roomExists) return res.status(404).json({ message: "Room not found" });
//         if (!isSpecialMember && !isGroupLeader) {
//             return res.status(403).json({
//                 message: "Only special_members or group_leader can kick a member from a seat"
//             });
//         }

//         const result = await kickOutMemberSeat(room_uid, Number(target_user_id));
//         if (result?.error === "NOT_MEMBER") {
//             return res.status(404).json({ message: "Target user is not a member of this room" });
//         }
//         if (result?.error === "NO_SEAT") {
//             return res.status(400).json({ message: "Target user is not currently on any seat" });
//         }

//         const io = req.app.get("io");
//         if (io) {
//             io.to(`room_${room_uid}`).emit("member_kicked_from_seat", {
//                 room_uid,
//                 user_id: Number(target_user_id),
//                 freed_seat: result.freedSeat,
//                 available_seats: result.room.available_seats
//             });
//             io.to(`user_${target_user_id}`).emit("kicked_from_seat", {
//                 room_uid,
//                 seat_no: result.freedSeat
//             });
//         }

//         return res.status(200).json({
//             message: `Member kicked out from seat ${result.freedSeat}`,
//             member: result.member,
//             room: result.room
//         });
//     } catch (err) {
//         console.error("kickMemberFromSeat error:", err.message);
//         return res.status(500).json({ message: "Server error", error: err.message });
//     }
// };


// module.exports = {
//     createNewRoom,
//     viewAllRooms,
//     editRoom,
//     removeRoom,
//     addMemberToRoom,
//     removeMemberFromRoom,
//     viewMyRooms,
//     viewAvailableSeats,
//     addRoomSeats,
//     lockRoomSeat,
//     muteRoomMember,
//     muteRoomSeat,
//     assignGroupLeader,
//     kickMemberFromSeat
// };

// controller/room/roomController.js






// changes by kashifffffffff





// const crypto = require("crypto");
// const {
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
//     getRequesterRoles,
//     setRoomPassword,
//     getRoomPassword
// } = require("../../module/Room/roomModule");

// const generateRoomUid = () => `ROOM-${crypto.randomInt(100000, 999999)}-${new Date().getFullYear()}`;
// const generateRoomMemberUid = () => `RM-${crypto.randomBytes(4).toString("hex")}`;
// // Helper: Generate a random 6-digit numeric code (100000 - 999999)
// const generateSixDigitCode = () => String(crypto.randomInt(100000, 1000000));



// // 1. CREATE ROOM
// const createNewRoom = async (req, res) => {
//     try {
//         const userId = Number(req.user.id);
//         const { room_name, room_role, room_level, total_seats } = req.body;

//         if (!room_name || room_name.trim() === "") {
//             return res.status(400).json({ message: "Room name is required" });
//         }

//         const seatCount = Math.max(0, parseInt(total_seats, 10) || 0);
//         const seatsArray = Array.from({ length: seatCount }, (_, i) => i + 1);

//         const room = await createRoom({
//             room_uid: generateRoomUid(),
//             user_id: userId,
//             room_name: room_name.trim(),
//             room_role: room_role || "members",
//             room_level: room_level ?? 1,
//             total_seats: seatCount,
//             seats: seatsArray,
//             available_seats: seatsArray
//         });

//         const io = req.app.get("io");
//         if (io) io.emit("room_created", room);

//         return res.status(201).json({
//             message: "Room created successfully",
//             room
//         });
//     } catch (err) {
//         console.error("createNewRoom error:", err.message);
//         return res.status(500).json({ message: "Server error", error: err.message });
//     }
// };


// // 2. GET ALL ROOMS
// const viewAllRooms = async (req, res) => {
//     try {
//         const rooms = await getAllRooms();
//         return res.status(200).json({
//             message: "Rooms fetched successfully",
//             count: rooms.length,
//             rooms
//         });
//     } catch (err) {
//         console.error("viewAllRooms error:", err.message);
//         return res.status(500).json({ message: "Server error", error: err.message });
//     }
// };


// // 3. UPDATE ROOM
// const editRoom = async (req, res) => {
//     try {
//         const { room_uid } = req.params;
//         const { room_name, room_role, room_level, is_active } = req.body;

//         const updated = await updateRoom(room_uid, {
//             room_name: room_name ? room_name.trim() : null,
//             room_role,
//             room_level,
//             is_active
//         });

//         if (!updated) return res.status(404).json({ message: "Room not found" });

//         const io = req.app.get("io");
//         if (io) io.to(`room_${room_uid}`).emit("room_updated", updated);

//         return res.status(200).json({
//             message: "Room updated successfully",
//             room: updated
//         });
//     } catch (err) {
//         console.error("editRoom error:", err.message);
//         return res.status(500).json({ message: "Server error", error: err.message });
//     }
// };


// // 4. DELETE ROOM
// const removeRoom = async (req, res) => {
//     try {
//         const { room_uid } = req.params;

//         const deleted = await deleteRoom(room_uid);
//         if (!deleted) return res.status(404).json({ message: "Room not found" });

//         const io = req.app.get("io");
//         if (io) io.to(`room_${room_uid}`).emit("room_deleted", { room_uid });

//         return res.status(200).json({
//             message: "Room deleted successfully",
//             room: deleted
//         });
//     } catch (err) {
//         console.error("removeRoom error:", err.message);
//         return res.status(500).json({ message: "Server error", error: err.message });
//     }
// };


// // 5. ADD ROOM MEMBERS
// const addMemberToRoom = async (req, res) => {
//     try {
//         const { room_uid } = req.params;
//         const { user_id, group_role = "member", mic_allowed = false, seat_no = null } = req.body;

//         if (!user_id) {
//             return res.status(400).json({ message: "user_id is required" });
//         }

//         const result = await addRoomMembers({
//             room_uid,
//             room_member_uid: generateRoomMemberUid(),
//             user_id: Number(user_id),
//             group_role,
//             mic_allowed,
//             seat_no
//         });

//         if (!result) return res.status(404).json({ message: "Room not found" });
//         if (result.error === "SEAT_UNAVAILABLE") {
//             return res.status(400).json({ message: "Requested seat is locked or unavailable" });
//         }

//         const io = req.app.get("io");
//         if (io) {
//             io.to(`room_${room_uid}`).emit("room_member_added", result);
//             io.to(`user_${user_id}`).emit("added_to_room", result.room);
//         }

//         return res.status(200).json({
//             message: "Member added successfully",
//             room: result.room,
//             member: result.member
//         });
//     } catch (err) {
//         console.error("addMemberToRoom error:", err.message);
//         return res.status(500).json({ message: "Server error", error: err.message });
//     }
// };


// // 6. REMOVE ROOM MEMBERS
// const removeMemberFromRoom = async (req, res) => {
//     try {
//         const { room_uid } = req.params;
//         const targetUserId = Number(req.params.userId || req.body.user_id);

//         if (!targetUserId) {
//             return res.status(400).json({ message: "user_id is required" });
//         }

//         const updatedRoom = await removeRoomMembers(room_uid, targetUserId);
//         if (!updatedRoom) return res.status(404).json({ message: "Room not found" });

//         const io = req.app.get("io");
//         if (io) {
//             io.to(`room_${room_uid}`).emit("room_member_removed", {
//                 room_uid,
//                 user_id: targetUserId,
//                 room: updatedRoom
//             });
//             io.to(`user_${targetUserId}`).emit("removed_from_room", { room_uid });
//         }

//         return res.status(200).json({
//             message: "Member removed successfully",
//             room: updatedRoom
//         });
//     } catch (err) {
//         console.error("removeMemberFromRoom error:", err.message);
//         return res.status(500).json({ message: "Server error", error: err.message });
//     }
// };


// // 7. GET MY ROOMS
// const viewMyRooms = async (req, res) => {
//     try {
//         const userId = Number(req.params.user_id || req.user.id);
//         const rooms = await getMyRooms(userId);

//         return res.status(200).json({
//             message: "My rooms fetched successfully",
//             count: rooms.length,
//             rooms
//         });
//     } catch (err) {
//         console.error("viewMyRooms error:", err.message);
//         return res.status(500).json({ message: "Server error", error: err.message });
//     }
// };


// // 8. GET ALL AVAILABLE SEATS
// const viewAvailableSeats = async (req, res) => {
//     try {
//         const { room_uid } = req.params;
//         const seatsData = await getAllAvailableSeats(room_uid);

//         if (!seatsData) return res.status(404).json({ message: "Room not found" });

//         return res.status(200).json({
//             message: "Available seats fetched successfully",
//             data: seatsData
//         });
//     } catch (err) {
//         console.error("viewAvailableSeats error:", err.message);
//         return res.status(500).json({ message: "Server error", error: err.message });
//     }
// };


// // 9. ADD SEATS (ONLY special_members)
// const addRoomSeats = async (req, res) => {
//     try {
//         const actorId = Number(req.user.id);
//         const { room_uid } = req.params;
//         const { seats_to_add } = req.body;

//         const count = parseInt(seats_to_add, 10);
//         if (!count || count <= 0) {
//             return res.status(400).json({ message: "A positive seats_to_add count is required" });
//         }

//         const { roomExists, isSpecialMember } = await getRequesterRoles(room_uid, actorId);
//         if (!roomExists) return res.status(404).json({ message: "Room not found" });
//         if (!isSpecialMember) {
//             return res.status(403).json({ message: "Only special_members can add seats" });
//         }

//         const updatedRoom = await addSeats(room_uid, count);

//         const io = req.app.get("io");
//         if (io) {
//             io.to(`room_${room_uid}`).emit("seats_added", {
//                 room_uid,
//                 seats_added: count,
//                 room: updatedRoom
//             });
//         }

//         return res.status(200).json({
//             message: `${count} seat(s) added successfully`,
//             room: updatedRoom
//         });
//     } catch (err) {
//         console.error("addRoomSeats error:", err.message);
//         return res.status(500).json({ message: "Server error", error: err.message });
//     }
// };


// // 10. TAKE SEAT
// const takeRoomSeat = async (req, res) => {
//     try {
//         const userId = Number(req.user.id);
//         const { room_uid } = req.params;
//         const { seat_no } = req.body;

//         if (seat_no === undefined || seat_no === null) {
//             return res.status(400).json({ message: "seat_no is required" });
//         }

//         const seatNum = parseInt(seat_no, 10);
//         const result = await takeSeat(room_uid, userId, seatNum);

//         if (result?.error === "NOT_MEMBER") {
//             return res.status(403).json({ message: "You must join the room before taking a seat" });
//         }
//         if (result?.error === "ROOM_NOT_FOUND") {
//             return res.status(404).json({ message: "Room not found" });
//         }
//         if (result?.error === "SEAT_UNAVAILABLE") {
//             return res.status(400).json({ message: "Seat is locked or already occupied" });
//         }

//         const io = req.app.get("io");
//         if (io) {
//             io.to(`room_${room_uid}`).emit("seat_taken", {
//                 room_uid,
//                 user_id: userId,
//                 seat_no: seatNum,
//                 available_seats: result.room.available_seats
//             });
//         }

//         return res.status(200).json({
//             message: `Seat ${seatNum} allocated successfully`,
//             member: result.member,
//             room: result.room
//         });
//     } catch (err) {
//         console.error("takeRoomSeat error:", err.message);
//         return res.status(500).json({ message: "Server error", error: err.message });
//     }
// };


// // 11. LOCK SEAT (ONLY group_leader)
// const lockRoomSeat = async (req, res) => {
//     try {
//         const actorId = Number(req.user.id);
//         const { room_uid } = req.params;
//         const { seat_no } = req.body;

//         if (seat_no === undefined || seat_no === null) {
//             return res.status(400).json({ message: "seat_no is required" });
//         }

//         const { roomExists, isGroupLeader } = await getRequesterRoles(room_uid, actorId);
//         if (!roomExists) return res.status(404).json({ message: "Room not found" });
//         if (!isGroupLeader) {
//             return res.status(403).json({ message: "Only group_leader can lock a seat" });
//         }

//         const seatNum = parseInt(seat_no, 10);
//         const updatedRoom = await lockSeat(room_uid, seatNum);
//         if (!updatedRoom) {
//             return res.status(400).json({ message: "Seat does not exist in this room" });
//         }

//         const io = req.app.get("io");
//         if (io) {
//             io.to(`room_${room_uid}`).emit("seat_locked", {
//                 room_uid,
//                 seat_no: seatNum,
//                 locked_seats: updatedRoom.locked_seats,
//                 available_seats: updatedRoom.available_seats
//             });
//         }

//         return res.status(200).json({
//             message: `Seat ${seatNum} locked successfully`,
//             room: updatedRoom
//         });
//     } catch (err) {
//         console.error("lockRoomSeat error:", err.message);
//         return res.status(500).json({ message: "Server error", error: err.message });
//     }
// };


// // 12. UNLOCK SEAT (ONLY group_leader)
// const unlockRoomSeat = async (req, res) => {
//     try {
//         const actorId = Number(req.user.id);
//         const { room_uid } = req.params;
//         const { seat_no } = req.body;

//         if (seat_no === undefined || seat_no === null) {
//             return res.status(400).json({ message: "seat_no is required" });
//         }

//         const { roomExists, isGroupLeader } = await getRequesterRoles(room_uid, actorId);
//         if (!roomExists) return res.status(404).json({ message: "Room not found" });
//         if (!isGroupLeader) {
//             return res.status(403).json({ message: "Only group_leader can unlock a seat" });
//         }

//         const seatNum = parseInt(seat_no, 10);
//         const updatedRoom = await unlockSeat(room_uid, seatNum);
//         if (!updatedRoom) {
//             return res.status(400).json({ message: "Seat does not exist in this room" });
//         }

//         const io = req.app.get("io");
//         if (io) {
//             io.to(`room_${room_uid}`).emit("seat_unlocked", {
//                 room_uid,
//                 seat_no: seatNum,
//                 locked_seats: updatedRoom.locked_seats,
//                 available_seats: updatedRoom.available_seats
//             });
//         }

//         return res.status(200).json({
//             message: `Seat ${seatNum} unlocked successfully`,
//             room: updatedRoom
//         });
//     } catch (err) {
//         console.error("unlockRoomSeat error:", err.message);
//         return res.status(500).json({ message: "Server error", error: err.message });
//     }
// };


// // 13. MUTE MEMBER (group_leader OR special_members)
// const muteRoomMember = async (req, res) => {
//     try {
//         const actorId = Number(req.user.id);
//         const { room_uid } = req.params;
//         const { target_user_id } = req.body;

//         if (!target_user_id) {
//             return res.status(400).json({ message: "target_user_id is required" });
//         }

//         const { roomExists, isSpecialMember, isGroupLeader } = await getRequesterRoles(room_uid, actorId);
//         if (!roomExists) return res.status(404).json({ message: "Room not found" });
//         if (!isSpecialMember && !isGroupLeader) {
//             return res.status(403).json({ message: "Only group_leader or special_members can mute a member" });
//         }

//         const updatedRoom = await muteMember(room_uid, Number(target_user_id));

//         const io = req.app.get("io");
//         if (io) {
//             io.to(`room_${room_uid}`).emit("member_muted", {
//                 room_uid,
//                 user_id: Number(target_user_id),
//                 muted_members: updatedRoom.muted_members
//             });
//         }

//         return res.status(200).json({
//             message: "Member muted successfully",
//             room: updatedRoom
//         });
//     } catch (err) {
//         console.error("muteRoomMember error:", err.message);
//         return res.status(500).json({ message: "Server error", error: err.message });
//     }
// };


// // 14. UNMUTE MEMBER (group_leader OR special_members)
// const unmuteRoomMember = async (req, res) => {
//     try {
//         const actorId = Number(req.user.id);
//         const { room_uid } = req.params;
//         const { target_user_id } = req.body;

//         if (!target_user_id) {
//             return res.status(400).json({ message: "target_user_id is required" });
//         }

//         const { roomExists, isSpecialMember, isGroupLeader } = await getRequesterRoles(room_uid, actorId);
//         if (!roomExists) return res.status(404).json({ message: "Room not found" });
//         if (!isSpecialMember && !isGroupLeader) {
//             return res.status(403).json({ message: "Only group_leader or special_members can unmute a member" });
//         }

//         const updatedRoom = await unmuteMember(room_uid, Number(target_user_id));

//         const io = req.app.get("io");
//         if (io) {
//             io.to(`room_${room_uid}`).emit("member_unmuted", {
//                 room_uid,
//                 user_id: Number(target_user_id),
//                 muted_members: updatedRoom.muted_members
//             });
//         }

//         return res.status(200).json({
//             message: "Member unmuted successfully",
//             room: updatedRoom
//         });
//     } catch (err) {
//         console.error("unmuteRoomMember error:", err.message);
//         return res.status(500).json({ message: "Server error", error: err.message });
//     }
// };


// // 15. MUTE SEATS (group_leader OR special_members)
// const muteRoomSeat = async (req, res) => {
//     try {
//         const actorId = Number(req.user.id);
//         const { room_uid } = req.params;
//         const { seat_no } = req.body;

//         if (seat_no === undefined || seat_no === null) {
//             return res.status(400).json({ message: "seat_no is required" });
//         }

//         const { roomExists, isSpecialMember, isGroupLeader } = await getRequesterRoles(room_uid, actorId);
//         if (!roomExists) return res.status(404).json({ message: "Room not found" });
//         if (!isSpecialMember && !isGroupLeader) {
//             return res.status(403).json({ message: "Only group_leader or special_members can mute a seat" });
//         }

//         const seatNum = parseInt(seat_no, 10);
//         const updatedRoom = await muteSeats(room_uid, seatNum);
//         if (!updatedRoom) {
//             return res.status(400).json({ message: "Seat does not exist in this room" });
//         }

//         const io = req.app.get("io");
//         if (io) {
//             io.to(`room_${room_uid}`).emit("seat_muted", {
//                 room_uid,
//                 seat_no: seatNum,
//                 muted_seats: updatedRoom.muted_seats
//             });
//         }

//         return res.status(200).json({
//             message: `Seat ${seatNum} muted successfully`,
//             room: updatedRoom
//         });
//     } catch (err) {
//         console.error("muteRoomSeat error:", err.message);
//         return res.status(500).json({ message: "Server error", error: err.message });
//     }
// };


// // 16. UNMUTE SEATS (group_leader OR special_members)
// const unmuteRoomSeat = async (req, res) => {
//     try {
//         const actorId = Number(req.user.id);
//         const { room_uid } = req.params;
//         const { seat_no } = req.body;

//         if (seat_no === undefined || seat_no === null) {
//             return res.status(400).json({ message: "seat_no is required" });
//         }

//         const { roomExists, isSpecialMember, isGroupLeader } = await getRequesterRoles(room_uid, actorId);
//         if (!roomExists) return res.status(404).json({ message: "Room not found" });
//         if (!isSpecialMember && !isGroupLeader) {
//             return res.status(403).json({ message: "Only group_leader or special_members can unmute a seat" });
//         }

//         const seatNum = parseInt(seat_no, 10);
//         const updatedRoom = await unmuteSeats(room_uid, seatNum);
//         if (!updatedRoom) {
//             return res.status(400).json({ message: "Seat does not exist in this room" });
//         }

//         const io = req.app.get("io");
//         if (io) {
//             io.to(`room_${room_uid}`).emit("seat_unmuted", {
//                 room_uid,
//                 seat_no: seatNum,
//                 muted_seats: updatedRoom.muted_seats
//             });
//         }

//         return res.status(200).json({
//             message: `Seat ${seatNum} unmuted successfully`,
//             room: updatedRoom
//         });
//     } catch (err) {
//         console.error("unmuteRoomSeat error:", err.message);
//         return res.status(500).json({ message: "Server error", error: err.message });
//     }
// };


// // 17. MAKE GROUP LEADER (ONLY special_members)
// const assignGroupLeader = async (req, res) => {
//     try {
//         const actorId = Number(req.user.id);
//         const { room_uid } = req.params;
//         const { target_user_id } = req.body;

//         if (!target_user_id) {
//             return res.status(400).json({ message: "target_user_id is required" });
//         }

//         const { roomExists, isSpecialMember } = await getRequesterRoles(room_uid, actorId);
//         if (!roomExists) return res.status(404).json({ message: "Room not found" });
//         if (!isSpecialMember) {
//             return res.status(403).json({ message: "Only special_members can assign a group_leader" });
//         }

//         const updatedMember = await makeGroupLeader(room_uid, Number(target_user_id));
//         if (!updatedMember) {
//             return res.status(404).json({ message: "Target user is not a member of this room" });
//         }

//         const io = req.app.get("io");
//         if (io) {
//             io.to(`room_${room_uid}`).emit("group_leader_assigned", {
//                 room_uid,
//                 user_id: Number(target_user_id),
//                 group_role: "group_leader"
//             });
//         }

//         return res.status(200).json({
//             message: "Member promoted to group_leader successfully",
//             member: updatedMember
//         });
//     } catch (err) {
//         console.error("assignGroupLeader error:", err.message);
//         return res.status(500).json({ message: "Server error", error: err.message });
//     }
// };


// // 18. KICK OUT MEMBER FROM SEAT (special_members OR group_leader)
// const kickMemberFromSeat = async (req, res) => {
//     try {
//         const actorId = Number(req.user.id);
//         const { room_uid } = req.params;
//         const { target_user_id } = req.body;

//         if (!target_user_id) {
//             return res.status(400).json({ message: "target_user_id is required" });
//         }

//         const { roomExists, isSpecialMember, isGroupLeader } = await getRequesterRoles(room_uid, actorId);
//         if (!roomExists) return res.status(404).json({ message: "Room not found" });
//         if (!isSpecialMember && !isGroupLeader) {
//             return res.status(403).json({
//                 message: "Only special_members or group_leader can kick a member from a seat"
//             });
//         }

//         const result = await kickOutMemberSeat(room_uid, Number(target_user_id));
//         if (result?.error === "NOT_MEMBER") {
//             return res.status(404).json({ message: "Target user is not a member of this room" });
//         }
//         if (result?.error === "NO_SEAT") {
//             return res.status(400).json({ message: "Target user is not currently on any seat" });
//         }

//         const io = req.app.get("io");
//         if (io) {
//             io.to(`room_${room_uid}`).emit("member_kicked_from_seat", {
//                 room_uid,
//                 user_id: Number(target_user_id),
//                 freed_seat: result.freedSeat,
//                 available_seats: result.room.available_seats
//             });
//             io.to(`user_${target_user_id}`).emit("kicked_from_seat", {
//                 room_uid,
//                 seat_no: result.freedSeat
//             });
//         }

//         return res.status(200).json({
//             message: `Member kicked out from seat ${result.freedSeat}`,
//             member: result.member,
//             room: result.room
//         });
//     } catch (err) {
//         console.error("kickMemberFromSeat error:", err.message);
//         return res.status(500).json({ message: "Server error", error: err.message });
//     }
// };



// // =====================================================
// // 1. GENERATE & SAVE 6-DIGIT ROOM PASSWORD (PUT /api/room/:roomUid/password)
// // =====================================================
// const createRoomPassword = async (req, res) => {
//     try {
//         const { roomUid } = req.params;
//         const requesterId = req.user.id;

//         const roles = await getRequesterRoles(roomUid, requesterId);
//         if (!roles.roomExists) {
//             return res.status(404).json({ message: "Room not found" });
//         }
//         if (!roles.isSpecialMember && !roles.isGroupLeader) {
//             return res.status(403).json({ message: "Only room owner or group leader can generate room password" });
//         }

//         const sixDigitCode = generateSixDigitCode();
//         const updated = await setRoomPassword(roomUid, sixDigitCode);

//         return res.status(200).json({
//             message: "6-digit room password generated successfully",
//             data: {
//                 room_uid: updated.room_uid,
//                 room_name: updated.room_name,
//                 has_password: true,
//                 room_password: updated.room_password,
//                 updated_at: updated.updated_at
//             }
//         });
//     } catch (err) {
//         console.error("createRoomPassword error:", err.message);
//         return res.status(500).json({ message: "Server error", error: err.message });
//     }
// };

// // =====================================================
// // 2. GET ROOM PASSWORD (GET /api/room/:roomUid/password)
// // =====================================================
// const fetchRoomPassword = async (req, res) => {
//     try {
//         const { roomUid } = req.params;
//         const requesterId = req.user.id;

//         const roles = await getRequesterRoles(roomUid, requesterId);
//         if (!roles.roomExists) {
//             return res.status(404).json({ message: "Room not found" });
//         }

//         const room = await getRoomPassword(roomUid);

//         // Only room owner or group leader can see the actual 6-digit code
//         const canViewCode = roles.isSpecialMember || roles.isGroupLeader;

//         return res.status(200).json({
//             message: "Room password info fetched",
//             data: {
//                 room_uid: room.room_uid,
//                 room_name: room.room_name,
//                 has_password: Boolean(room.room_password),
//                 room_password: canViewCode ? room.room_password : null
//             }
//         });
//     } catch (err) {
//         console.error("fetchRoomPassword error:", err.message);
//         return res.status(500).json({ message: "Server error", error: err.message });
//     }
// };

// module.exports = {
//     createNewRoom,
//     viewAllRooms,
//     editRoom,
//     removeRoom,
//     addMemberToRoom,
//     removeMemberFromRoom,
//     viewMyRooms,
//     viewAvailableSeats,
//     addRoomSeats,
//     takeRoomSeat,
//     lockRoomSeat,
//     unlockRoomSeat,
//     muteRoomMember,
//     unmuteRoomMember,
//     muteRoomSeat,
//     unmuteRoomSeat,
//     assignGroupLeader,
//     kickMemberFromSeat
// };


const crypto = require("crypto");
// Top of roomControllers.js — remove takeRoomSeat from require:
const {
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
    getRoomPassword
} = require("../../module/Room/roomModule");
// const {
//     getRequesterRoles,
//     createRoom,
//     takeRoomSeat,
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
//     getRoomPassword
// } = require("../../module/Room/roomModule");

const generateRoomUid = () => `ROOM-${crypto.randomInt(100000, 999999)}-${new Date().getFullYear()}`;
const generateRoomMemberUid = () => `RM-${crypto.randomBytes(4).toString("hex")}`;
const generateSixDigitCode = () => String(crypto.randomInt(100000, 1000000));


// 1. CREATE ROOM (Supports optional password generation if use_password: true)
const createNewRoom = async (req, res) => {
    try {
        const userId = Number(req.user.id);
        const { room_name, room_role, room_level, total_seats, use_password } = req.body;

        if (!room_name || room_name.trim() === "") {
            return res.status(400).json({ message: "Room name is required" });
        }

        const seatCount = Math.max(0, parseInt(total_seats, 10) || 0);
        const seatsArray = Array.from({ length: seatCount }, (_, i) => i + 1);
        const roomPassword = use_password ? generateSixDigitCode() : null;

        const room = await createRoom({
            room_uid: generateRoomUid(),
            user_id: userId,
            room_name: room_name.trim(),
            room_role: room_role || "members",
            room_level: room_level ?? 1,
            room_password: roomPassword,
            total_seats: seatCount,
            seats: seatsArray,
            available_seats: seatsArray
        });

        const io = req.app.get("io");
        if (io) io.emit("room_created", room);

        return res.status(201).json({
            message: "Room created successfully",
            room
        });
    } catch (err) {
        console.error("createNewRoom error:", err.message);
        return res.status(500).json({ message: "Server error", error: err.message });
    }
};


// // 2. GET ALL ROOMS
// const viewAllRooms = async (req, res) => {
//     try {
//         const rooms = await getAllRooms();
//         return res.status(200).json({
//             message: "Rooms fetched successfully",
//             count: rooms.length,
//             rooms
//         });
//     } catch (err) {
//         console.error("viewAllRooms error:", err.message);
//         return res.status(500).json({ message: "Server error", error: err.message });
//     }
// };


// 3. UPDATE ROOM
const editRoom = async (req, res) => {
    try {
        const { room_uid } = req.params;
        const { room_name, room_role, room_level, is_active } = req.body;

        const updated = await updateRoom(room_uid, {
            room_name: room_name ? room_name.trim() : null,
            room_role,
            room_level,
            is_active
        });

        if (!updated) return res.status(404).json({ message: "Room not found" });

        const io = req.app.get("io");
        if (io) io.to(`room_${room_uid}`).emit("room_updated", updated);

        return res.status(200).json({
            message: "Room updated successfully",
            room: updated
        });
    } catch (err) {
        console.error("editRoom error:", err.message);
        return res.status(500).json({ message: "Server error", error: err.message });
    }
};


// 4. DELETE ROOM
const removeRoom = async (req, res) => {
    try {
        const { room_uid } = req.params;

        const deleted = await deleteRoom(room_uid);
        if (!deleted) return res.status(404).json({ message: "Room not found" });

        const io = req.app.get("io");
        if (io) io.to(`room_${room_uid}`).emit("room_deleted", { room_uid });

        return res.status(200).json({
            message: "Room deleted successfully",
            room: deleted
        });
    } catch (err) {
        console.error("removeRoom error:", err.message);
        return res.status(500).json({ message: "Server error", error: err.message });
    }
};


// 5. ADD / JOIN ROOM MEMBERS (Verifies 6-digit password if room is locked)
const addMemberToRoom = async (req, res) => {
    try {
        const { room_uid } = req.params;
        const userId = Number(req.body.user_id || req.user.id);
        const { group_role = "member", mic_allowed = false, seat_no = null, password } = req.body;

        if (!userId) {
            return res.status(400).json({ message: "user_id is required" });
        }

        // Fetch room to check if a 6-digit password is set
        const rawRoom = await getRoomPassword(room_uid);
        if (!rawRoom) {
            return res.status(404).json({ message: "Room not found" });
        }

        // Verify password if room has one (skip if requester is the room owner)
        if (rawRoom.room_password && String(rawRoom.user_id) !== String(userId)) {
            if (String(password || "").trim() !== String(rawRoom.room_password)) {
                return res.status(401).json({
                    message: "Incorrect 6-digit room password",
                    requires_password: true
                });
            }
        }

        const result = await addRoomMembers({
            room_uid,
            room_member_uid: generateRoomMemberUid(),
            user_id: userId,
            group_role,
            mic_allowed,
            seat_no
        });

        if (!result) return res.status(404).json({ message: "Room not found" });
        if (result.error === "SEAT_UNAVAILABLE") {
            return res.status(400).json({ message: "Requested seat is locked or unavailable" });
        }

        const io = req.app.get("io");
        if (io) {
            io.to(`room_${room_uid}`).emit("room_member_added", result);
            io.to(`user_${userId}`).emit("added_to_room", result.room);
        }

        return res.status(200).json({
            message: "Member added successfully",
            room: result.room,
            member: result.member
        });
    } catch (err) {
        console.error("addMemberToRoom error:", err.message);
        return res.status(500).json({ message: "Server error", error: err.message });
    }
};


// 6. REMOVE ROOM MEMBERS
const removeMemberFromRoom = async (req, res) => {
    try {
        const { room_uid } = req.params;
        const targetUserId = Number(req.params.userId || req.body.user_id);

        if (!targetUserId) {
            return res.status(400).json({ message: "user_id is required" });
        }

        const updatedRoom = await removeRoomMembers(room_uid, targetUserId);
        if (!updatedRoom) return res.status(404).json({ message: "Room not found" });

        const io = req.app.get("io");
        if (io) {
            io.to(`room_${room_uid}`).emit("room_member_removed", {
                room_uid,
                user_id: targetUserId,
                room: updatedRoom
            });
            io.to(`user_${targetUserId}`).emit("removed_from_room", { room_uid });
        }

        return res.status(200).json({
            message: "Member removed successfully",
            room: updatedRoom
        });
    } catch (err) {
        console.error("removeMemberFromRoom error:", err.message);
        return res.status(500).json({ message: "Server error", error: err.message });
    }
};


// 7. GET MY ROOMS
const viewMyRooms = async (req, res) => {
    try {
        const userId = Number(req.params.user_id || req.user.id);
        const rooms = await getMyRooms(userId);

        return res.status(200).json({
            message: "My rooms fetched successfully",
            count: rooms.length,
            rooms
        });
    } catch (err) {
        console.error("viewMyRooms error:", err.message);
        return res.status(500).json({ message: "Server error", error: err.message });
    }
};


// 8. GET ALL AVAILABLE SEATS
const viewAvailableSeats = async (req, res) => {
    try {
        const { room_uid } = req.params;
        const seatsData = await getAllAvailableSeats(room_uid);

        if (!seatsData) return res.status(404).json({ message: "Room not found" });

        return res.status(200).json({
            message: "Available seats fetched successfully",
            data: seatsData
        });
    } catch (err) {
        console.error("viewAvailableSeats error:", err.message);
        return res.status(500).json({ message: "Server error", error: err.message });
    }
};


// 9. ADD SEATS (ONLY special_members)
const addRoomSeats = async (req, res) => {
    try {
        const actorId = Number(req.user.id);
        const { room_uid } = req.params;
        const { seats_to_add } = req.body;

        const count = parseInt(seats_to_add, 10);
        if (!count || count <= 0) {
            return res.status(400).json({ message: "A positive seats_to_add count is required" });
        }

        const { roomExists, isSpecialMember } = await getRequesterRoles(room_uid, actorId);
        if (!roomExists) return res.status(404).json({ message: "Room not found" });
        if (!isSpecialMember) {
            return res.status(403).json({ message: "Only special_members can add seats" });
        }

        const updatedRoom = await addSeats(room_uid, count);

        const io = req.app.get("io");
        if (io) {
            io.to(`room_${room_uid}`).emit("seats_added", {
                room_uid,
                seats_added: count,
                room: updatedRoom
            });
        }

        return res.status(200).json({
            message: `${count} seat(s) added successfully`,
            room: updatedRoom
        });
    } catch (err) {
        console.error("addRoomSeats error:", err.message);
        return res.status(500).json({ message: "Server error", error: err.message });
    }
};


// // 10. TAKE SEAT
// const takeRoomSeat = async (req, res) => {
//     try {
//         const userId = Number(req.user.id);
//         const { room_uid } = req.params;
//         const { seat_no } = req.body;

//         if (seat_no === undefined || seat_no === null) {
//             return res.status(400).json({ message: "seat_no is required" });
//         }

//         const seatNum = parseInt(seat_no, 10);
//         const result = await takeSeat(room_uid, userId, seatNum);

//         if (result?.error === "NOT_MEMBER") {
//             return res.status(403).json({ message: "You must join the room before taking a seat" });
//         }
//         if (result?.error === "ROOM_NOT_FOUND") {
//             return res.status(404).json({ message: "Room not found" });
//         }
//         if (result?.error === "SEAT_UNAVAILABLE") {
//             return res.status(400).json({ message: "Seat is locked or already occupied" });
//         }

//         const io = req.app.get("io");
//         if (io) {
//             io.to(`room_${room_uid}`).emit("seat_taken", {
//                 room_uid,
//                 user_id: userId,
//                 seat_no: seatNum,
//                 available_seats: result.room.available_seats
//             });
//         }

//         return res.status(200).json({
//             message: `Seat ${seatNum} allocated successfully`,
//             member: result.member,
//             room: result.room
//         });
//     } catch (err) {
//         console.error("takeRoomSeat error:", err.message);
//         return res.status(500).json({ message: "Server error", error: err.message });
//     }
// };

// 10. TAKE SEAT (accepts either seat_no or seat_number)
const takeRoomSeat = async (req, res) => {
    try {
        const userId = Number(req.user.id);
        const { room_uid } = req.params;
        const seatInput = req.body.seat_no ?? req.body.seat_number;

        if (seatInput === undefined || seatInput === null) {
            return res.status(400).json({ message: "seat_no is required" });
        }

        const seatNum = parseInt(seatInput, 10);
        const result = await takeSeat(room_uid, userId, seatNum);

        if (result?.error === "NOT_MEMBER") {
            return res.status(403).json({ message: "You must join the room before taking a seat" });
        }
        if (result?.error === "ROOM_NOT_FOUND") {
            return res.status(404).json({ message: "Room not found" });
        }
        if (result?.error === "SEAT_UNAVAILABLE") {
            return res.status(400).json({ message: "Seat is locked or already occupied" });
        }

        const io = req.app.get("io");
        if (io) {
            io.to(`room_${room_uid}`).emit("seat_taken", {
                room_uid,
                user_id: userId,
                seat_no: seatNum,
                available_seats: result.room.available_seats
            });
        }

        return res.status(200).json({
            message: `Seat ${seatNum} allocated successfully`,
            member: result.member,
            room: result.room
        });
    } catch (err) {
        console.error("takeRoomSeat error:", err.message);
        return res.status(500).json({ message: "Server error", error: err.message });
    }
};

// 11. LOCK SEAT (ONLY group_leader)
const lockRoomSeat = async (req, res) => {
    try {
        const actorId = Number(req.user.id);
        const { room_uid } = req.params;
        const { seat_no } = req.body;

        if (seat_no === undefined || seat_no === null) {
            return res.status(400).json({ message: "seat_no is required" });
        }

        const { roomExists, isGroupLeader } = await getRequesterRoles(room_uid, actorId);
        if (!roomExists) return res.status(404).json({ message: "Room not found" });
        if (!isGroupLeader) {
            return res.status(403).json({ message: "Only group_leader can lock a seat" });
        }

        const seatNum = parseInt(seat_no, 10);
        const updatedRoom = await lockSeat(room_uid, seatNum);
        if (!updatedRoom) {
            return res.status(400).json({ message: "Seat does not exist in this room" });
        }

        const io = req.app.get("io");
        if (io) {
            io.to(`room_${room_uid}`).emit("seat_locked", {
                room_uid,
                seat_no: seatNum,
                locked_seats: updatedRoom.locked_seats,
                available_seats: updatedRoom.available_seats
            });
        }

        return res.status(200).json({
            message: `Seat ${seatNum} locked successfully`,
            room: updatedRoom
        });
    } catch (err) {
        console.error("lockRoomSeat error:", err.message);
        return res.status(500).json({ message: "Server error", error: err.message });
    }
};


// 12. UNLOCK SEAT (ONLY group_leader)
const unlockRoomSeat = async (req, res) => {
    try {
        const actorId = Number(req.user.id);
        const { room_uid } = req.params;
        const { seat_no } = req.body;

        if (seat_no === undefined || seat_no === null) {
            return res.status(400).json({ message: "seat_no is required" });
        }

        const { roomExists, isGroupLeader } = await getRequesterRoles(room_uid, actorId);
        if (!roomExists) return res.status(404).json({ message: "Room not found" });
        if (!isGroupLeader) {
            return res.status(403).json({ message: "Only group_leader can unlock a seat" });
        }

        const seatNum = parseInt(seat_no, 10);
        const updatedRoom = await unlockSeat(room_uid, seatNum);
        if (!updatedRoom) {
            return res.status(400).json({ message: "Seat does not exist in this room" });
        }

        const io = req.app.get("io");
        if (io) {
            io.to(`room_${room_uid}`).emit("seat_unlocked", {
                room_uid,
                seat_no: seatNum,
                locked_seats: updatedRoom.locked_seats,
                available_seats: updatedRoom.available_seats
            });
        }

        return res.status(200).json({
            message: `Seat ${seatNum} unlocked successfully`,
            room: updatedRoom
        });
    } catch (err) {
        console.error("unlockRoomSeat error:", err.message);
        return res.status(500).json({ message: "Server error", error: err.message });
    }
};


// 13. MUTE MEMBER (group_leader OR special_members)
const muteRoomMember = async (req, res) => {
    try {
        const actorId = Number(req.user.id);
        const { room_uid } = req.params;
        const { target_user_id } = req.body;

        if (!target_user_id) {
            return res.status(400).json({ message: "target_user_id is required" });
        }

        const { roomExists, isSpecialMember, isGroupLeader } = await getRequesterRoles(room_uid, actorId);
        if (!roomExists) return res.status(404).json({ message: "Room not found" });
        if (!isSpecialMember && !isGroupLeader) {
            return res.status(403).json({ message: "Only group_leader or special_members can mute a member" });
        }

        const updatedRoom = await muteMember(room_uid, Number(target_user_id));

        const io = req.app.get("io");
        if (io) {
            io.to(`room_${room_uid}`).emit("member_muted", {
                room_uid,
                user_id: Number(target_user_id),
                muted_members: updatedRoom.muted_members
            });
        }

        return res.status(200).json({
            message: "Member muted successfully",
            room: updatedRoom
        });
    } catch (err) {
        console.error("muteRoomMember error:", err.message);
        return res.status(500).json({ message: "Server error", error: err.message });
    }
};


// 14. UNMUTE MEMBER (group_leader OR special_members)
const unmuteRoomMember = async (req, res) => {
    try {
        const actorId = Number(req.user.id);
        const { room_uid } = req.params;
        const { target_user_id } = req.body;

        if (!target_user_id) {
            return res.status(400).json({ message: "target_user_id is required" });
        }

        const { roomExists, isSpecialMember, isGroupLeader } = await getRequesterRoles(room_uid, actorId);
        if (!roomExists) return res.status(404).json({ message: "Room not found" });
        if (!isSpecialMember && !isGroupLeader) {
            return res.status(403).json({ message: "Only group_leader or special_members can unmute a member" });
        }

        const updatedRoom = await unmuteMember(room_uid, Number(target_user_id));

        const io = req.app.get("io");
        if (io) {
            io.to(`room_${room_uid}`).emit("member_unmuted", {
                room_uid,
                user_id: Number(target_user_id),
                muted_members: updatedRoom.muted_members
            });
        }

        return res.status(200).json({
            message: "Member unmuted successfully",
            room: updatedRoom
        });
    } catch (err) {
        console.error("unmuteRoomMember error:", err.message);
        return res.status(500).json({ message: "Server error", error: err.message });
    }
};


// 15. MUTE SEATS (group_leader OR special_members)
const muteRoomSeat = async (req, res) => {
    try {
        const actorId = Number(req.user.id);
        const { room_uid } = req.params;
        const { seat_no } = req.body;

        if (seat_no === undefined || seat_no === null) {
            return res.status(400).json({ message: "seat_no is required" });
        }

        const { roomExists, isSpecialMember, isGroupLeader } = await getRequesterRoles(room_uid, actorId);
        if (!roomExists) return res.status(404).json({ message: "Room not found" });
        if (!isSpecialMember && !isGroupLeader) {
            return res.status(403).json({ message: "Only group_leader or special_members can mute a seat" });
        }

        const seatNum = parseInt(seat_no, 10);
        const updatedRoom = await muteSeats(room_uid, seatNum);
        if (!updatedRoom) {
            return res.status(400).json({ message: "Seat does not exist in this room" });
        }

        const io = req.app.get("io");
        if (io) {
            io.to(`room_${room_uid}`).emit("seat_muted", {
                room_uid,
                seat_no: seatNum,
                muted_seats: updatedRoom.muted_seats
            });
        }

        return res.status(200).json({
            message: `Seat ${seatNum} muted successfully`,
            room: updatedRoom
        });
    } catch (err) {
        console.error("muteRoomSeat error:", err.message);
        return res.status(500).json({ message: "Server error", error: err.message });
    }
};


// 16. UNMUTE SEATS (group_leader OR special_members)
const unmuteRoomSeat = async (req, res) => {
    try {
        const actorId = Number(req.user.id);
        const { room_uid } = req.params;
        const { seat_no } = req.body;

        if (seat_no === undefined || seat_no === null) {
            return res.status(400).json({ message: "seat_no is required" });
        }

        const { roomExists, isSpecialMember, isGroupLeader } = await getRequesterRoles(room_uid, actorId);
        if (!roomExists) return res.status(404).json({ message: "Room not found" });
        if (!isSpecialMember && !isGroupLeader) {
            return res.status(403).json({ message: "Only group_leader or special_members can unmute a seat" });
        }

        const seatNum = parseInt(seat_no, 10);
        const updatedRoom = await unmuteSeats(room_uid, seatNum);
        if (!updatedRoom) {
            return res.status(400).json({ message: "Seat does not exist in this room" });
        }

        const io = req.app.get("io");
        if (io) {
            io.to(`room_${room_uid}`).emit("seat_unmuted", {
                room_uid,
                seat_no: seatNum,
                muted_seats: updatedRoom.muted_seats
            });
        }

        return res.status(200).json({
            message: `Seat ${seatNum} unmuted successfully`,
            room: updatedRoom
        });
    } catch (err) {
        console.error("unmuteRoomSeat error:", err.message);
        return res.status(500).json({ message: "Server error", error: err.message });
    }
};


// 17. MAKE GROUP LEADER (ONLY special_members)
const assignGroupLeader = async (req, res) => {
    try {
        const actorId = Number(req.user.id);
        const { room_uid } = req.params;
        const { target_user_id } = req.body;

        if (!target_user_id) {
            return res.status(400).json({ message: "target_user_id is required" });
        }

        const { roomExists, isSpecialMember, isGroupLeader } = await getRequesterRoles(room_uid, actorId); //ghazi added: allow group_leader too
        if (!roomExists) return res.status(404).json({ message: "Room not found" });
        if (!isSpecialMember && !isGroupLeader) { //ghazi added
            return res.status(403).json({ message: "Only special_members or group_leader can assign a group_leader" });
        }

        const updatedMember = await makeGroupLeader(room_uid, Number(target_user_id));
        if (!updatedMember) {
            return res.status(404).json({ message: "Target user is not a member of this room" });
        }

        const io = req.app.get("io");
        if (io) {
            io.to(`room_${room_uid}`).emit("group_leader_assigned", {
                room_uid,
                user_id: Number(target_user_id),
                group_role: "group_leader"
            });
        }

        return res.status(200).json({
            message: "Member promoted to group_leader successfully",
            member: updatedMember
        });
    } catch (err) {
        console.error("assignGroupLeader error:", err.message);
        return res.status(500).json({ message: "Server error", error: err.message });
    }
};


// 18. KICK OUT MEMBER FROM SEAT (special_members OR group_leader)
const kickMemberFromSeat = async (req, res) => {
    try {
        const actorId = Number(req.user.id);
        const { room_uid } = req.params;
        const { target_user_id } = req.body;

        if (!target_user_id) {
            return res.status(400).json({ message: "target_user_id is required" });
        }

        const isSelf = Number(target_user_id) === actorId; //ghazi added: allow members to leave their own seat
        const { roomExists, isSpecialMember, isGroupLeader } = await getRequesterRoles(room_uid, actorId);
        if (!roomExists) return res.status(404).json({ message: "Room not found" });
        if (!isSelf && !isSpecialMember && !isGroupLeader) { //ghazi added
            return res.status(403).json({
                message: "Only special_members or group_leader can kick a member from a seat"
            });
        }

        const result = await kickOutMemberSeat(room_uid, Number(target_user_id));
        if (result?.error === "NOT_MEMBER") {
            return res.status(404).json({ message: "Target user is not a member of this room" });
        }
        if (result?.error === "NO_SEAT") {
            return res.status(400).json({ message: "Target user is not currently on any seat" });
        }

        const io = req.app.get("io");
        if (io) {
            io.to(`room_${room_uid}`).emit("member_kicked_from_seat", {
                room_uid,
                user_id: Number(target_user_id),
                freed_seat: result.freedSeat,
                available_seats: result.room.available_seats
            });
            io.to(`user_${target_user_id}`).emit("kicked_from_seat", {
                room_uid,
                seat_no: result.freedSeat
            });
        }

        return res.status(200).json({
            message: `Member kicked out from seat ${result.freedSeat}`,
            member: result.member,
            room: result.room
        });
    } catch (err) {
        console.error("kickMemberFromSeat error:", err.message);
        return res.status(500).json({ message: "Server error", error: err.message });
    }
};


// 19. GENERATE & SAVE 6-DIGIT ROOM PASSWORD (PUT /api/room/:room_uid/password)
const createRoomPassword = async (req, res) => {
    try {
        const { room_uid } = req.params;
        const requesterId = Number(req.user.id);

        const roles = await getRequesterRoles(room_uid, requesterId);
        if (!roles.roomExists) {
            return res.status(404).json({ message: "Room not found" });
        }
        if (!roles.isSpecialMember && !roles.isGroupLeader) {
            return res.status(403).json({ message: "Only room owner or group leader can generate room password" });
        }

        const sixDigitCode = generateSixDigitCode();
        const updated = await setRoomPassword(room_uid, sixDigitCode);

        return res.status(200).json({
            message: "6-digit room password generated successfully",
            data: {
                room_uid: updated.room_uid,
                room_name: updated.room_name,
                has_password: true,
                room_password: updated.room_password,
                updated_at: updated.updated_at
            }
        });
    } catch (err) {
        console.error("createRoomPassword error:", err.message);
        return res.status(500).json({ message: "Server error", error: err.message });
    }
};


// 20. GET ROOM PASSWORD (GET /api/room/:room_uid/password)
const fetchRoomPassword = async (req, res) => {
    try {
        const { room_uid } = req.params;
        const requesterId = Number(req.user.id);

        const roles = await getRequesterRoles(room_uid, requesterId);
        if (!roles.roomExists) {
            return res.status(404).json({ message: "Room not found" });
        }

        const room = await getRoomPassword(room_uid);
        const canViewCode = roles.isSpecialMember || roles.isGroupLeader;

        return res.status(200).json({
            message: "Room password info fetched",
            data: {
                room_uid: room.room_uid,
                room_name: room.room_name,
                has_password: Boolean(room.room_password),
                room_password: canViewCode ? room.room_password : null
            }
        });
    } catch (err) {
        console.error("fetchRoomPassword error:", err.message);
        return res.status(500).json({ message: "Server error", error: err.message });
    }
};


// ghazi: minor changes for making the seat assignment work
const takeSeatController = async (req, res) => {
  try {
    const { room_uid } = req.params;
    const { seat_number } = req.body;
    const user_id = req.user.id;
    const seat = await takeRoomSeat(room_uid, user_id, seat_number);
    if (!seat) return res.status(400).json({ message: "Seat unavailable or locked" });
    return res.json({ success: true, seat });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// =====================================================
// ADMIN: GET ALL ROOMS (WITH OWNER NAME & UID)
// GET /api/admin/room/allrooms
// =====================================================
const viewAllRooms = async (req, res) => {
    try {
        const rooms = await getAllRooms();

        return res.status(200).json({
            success: true,
            message: "Rooms fetched successfully",
            count: rooms.length,
            rooms
        });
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
// ADMIN: CHANGE ROOM ROLE ('members' | 'special_members')
// PUT /api/admin/room/role/:room_uid
// Body: { "room_role": "special_members" }
// =====================================================
const changeRoomRoleByAdmin = async (req, res) => {
    try {
        const { room_uid } = req.params;
        const { room_role } = req.body;

        const allowedRoles = ["members", "special_members"];
        if (!room_role || !allowedRoles.includes(room_role.trim().toLowerCase())) {
            return res.status(400).json({
                success: false,
                message: "Invalid room_role. Allowed: members, special_members"
            });
        }

        const updatedRoom = await adminChangeRoomRole(
            room_uid,
            room_role.trim().toLowerCase()
        );

        if (!updatedRoom) {
            return res.status(404).json({
                success: false,
                message: "Room not found"
            });
        }

        const io = req.app.get("io");
        if (io) {
            io.emit("room_role_updated", {
                room_uid: updatedRoom.room_uid,
                room_role: updatedRoom.room_role,
                owner_name: updatedRoom.owner_name
            });
        }

        return res.status(200).json({
            success: true,
            message: "Room role updated successfully",
            room: updatedRoom
        });
    } catch (err) {
        console.error("changeRoomRoleByAdmin error:", err.message);
        return res.status(500).json({
            success: false,
            message: "Server error",
            error: err.message
        });
    }
};

module.exports = {
    createNewRoom,
    takeSeatController,
    viewAllRooms,
    changeRoomRoleByAdmin,
    editRoom,
    removeRoom,
    addMemberToRoom,
    removeMemberFromRoom,
    viewMyRooms,
    viewAvailableSeats,
    addRoomSeats,
    takeRoomSeat,
    lockRoomSeat,
    unlockRoomSeat,
    muteRoomMember,
    unmuteRoomMember,
    muteRoomSeat,
    unmuteRoomSeat,
    assignGroupLeader,
    kickMemberFromSeat,
    createRoomPassword,
    fetchRoomPassword
};