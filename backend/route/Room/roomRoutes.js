// // // routes/RoomRoutes.js
// // const express = require("express");
// // const router = express.Router();

// // const {
// //   addRoom,
// //   removeRoom,
// //   addMember,
// //   removeMember,
// //   viewMyRooms,
// // } = require("../../controller/Room/roomControllers");

// // const { verifyToken } = require("../../middleware/jwtauthication");

// // // =====================================================
// // // ROOM ROUTES (/api/rooms)
// // // =====================================================

// // // Room CRUD
// // router.post("/create", verifyToken, addRoom); // POST   /api/rooms

// // router.get("/my-rooms", verifyToken, viewMyRooms); // GET    /api/rooms/my-rooms
// // router.get("/my-rooms/:user_id", verifyToken, viewMyRooms); // GET    /api/rooms/my-rooms/:user_id
// // router.delete("/delete/:room_uid", verifyToken, removeRoom); // DELETE /api/rooms/:room_uid

// // // Room Members Array Management
// // router.post("/:room_uid/members", verifyToken, addMember); // POST   /api/rooms/:room_uid/members
// // router.delete("/:room_uid/members", verifyToken, removeMember); // DELETE /api/rooms/:room_uid/members (user_id in body or JWT)
// // router.delete("/:room_uid/members/:userId", verifyToken, removeMember); // DELETE /api/rooms/:room_uid/members/:userId

// // module.exports = router;

// // routes/room/roomRoutes.js
// const express = require("express");
// const router = express.Router();
// const { verifyToken } = require("../../middleware/jwtauthication"); // adjust path if needed

// const {
//   createNewRoom,
//   removeRoom,
//   addMemberToRoom,
//   removeMemberFromRoom,
//   viewMyRooms,
//   viewAvailableSeats,
//   addRoomSeats,
//   lockRoomSeat,
//   muteRoomMember,
//   muteRoomSeat,
//   assignGroupLeader,
//   kickMemberFromSeat,
// } = require("../../controller/Room/roomControllers");

// // ======================================
// // ROOM CRUD ROUTES
// // ======================================
// router.post("/create", verifyToken, createNewRoom); // 1. Create room

// router.get("/my-rooms", verifyToken, viewMyRooms); // 7a. Get logged-in user's rooms
// router.get("/my-rooms/:user_id", verifyToken, viewMyRooms); // 7b. Get rooms by user_id
// router.delete("/delete/:room_uid", verifyToken, removeRoom); // 4. Delete room

// // ======================================
// // ROOM MEMBER ROUTES
// // ======================================
// router.post("/:room_uid/members", verifyToken, addMemberToRoom); // 5. Add member
// router.delete("/:room_uid/members", verifyToken, removeMemberFromRoom); // 6a. Remove member (user_id in body)
// router.delete("/:room_uid/members/:userId", verifyToken, removeMemberFromRoom); // 6b. Remove member (userId in params)
// router.patch("/:room_uid/group-leader", verifyToken, assignGroupLeader); // 13. Make group leader (special_members)
// router.patch("/:room_uid/mute-member", verifyToken, muteRoomMember); // 11. Mute member (leader / special_members)

// // ======================================
// // SEAT MANAGEMENT ROUTES
// // ======================================
// router.get("/:room_uid/seats/available", verifyToken, viewAvailableSeats); // 8. Get all available seats
// router.post("/:room_uid/seats", verifyToken, addRoomSeats); // 9. Add seats (special_members)
// router.patch("/:room_uid/seats/lock", verifyToken, lockRoomSeat); // 10. Lock seat (group_leader)
// router.patch("/:room_uid/seats/mute", verifyToken, muteRoomSeat); // 12. Mute seat (leader / special_members)
// router.patch("/:room_uid/seats/kick", verifyToken, kickMemberFromSeat); // 14. Kick member from seat (leader / special_members)

// module.exports = router;

// routes/room/roomRoutes.js
const express = require("express");
const router = express.Router();
const { verifyToken } = require("../../middleware/jwtauthication"); // adjust path if needed

const {
  createNewRoom,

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
} = require("../../controller/Room/roomControllers");

// ROOM CRUD
router.post("/create", verifyToken, createNewRoom);

router.get("/my-rooms", verifyToken, viewMyRooms);
router.get("/my-rooms/:user_id", verifyToken, viewMyRooms);
router.delete("/delete/:room_uid", verifyToken, removeRoom);

// ROOM MEMBERS
router.post("/:room_uid/members", verifyToken, addMemberToRoom);
router.delete("/:room_uid/members", verifyToken, removeMemberFromRoom);
router.delete("/:room_uid/members/:userId", verifyToken, removeMemberFromRoom);
router.patch("/:room_uid/group-leader", verifyToken, assignGroupLeader);
router.patch("/:room_uid/mute-member", verifyToken, muteRoomMember);
router.patch("/:room_uid/unmute-member", verifyToken, unmuteRoomMember);

// SEAT MANAGEMENT
router.get("/:room_uid/seats/available", verifyToken, viewAvailableSeats);
router.post("/:room_uid/seats", verifyToken, addRoomSeats);
router.patch("/:room_uid/seats/take", verifyToken, takeRoomSeat);
router.patch("/:room_uid/seats/lock", verifyToken, lockRoomSeat);
router.patch("/:room_uid/seats/unlock", verifyToken, unlockRoomSeat);
router.patch("/:room_uid/seats/mute", verifyToken, muteRoomSeat);
router.patch("/:room_uid/seats/unmute", verifyToken, unmuteRoomSeat);
router.patch("/:room_uid/seats/kick", verifyToken, kickMemberFromSeat);

module.exports = router;
