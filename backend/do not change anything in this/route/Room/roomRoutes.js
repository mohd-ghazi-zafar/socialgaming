// routes/RoomRoutes.js
const express = require("express");
const router = express.Router();

const {
  addRoom,
  removeRoom,
  addMember,
  removeMember,
  viewMyRooms,
} = require("../../controller/Room/roomControllers");

const { verifyToken } = require("../../middleware/jwtauthication");

// =====================================================
// ROOM ROUTES (/api/rooms)
// =====================================================

// Room CRUD
router.post("/create", verifyToken, addRoom); // POST   /api/rooms

router.get("/my-rooms", verifyToken, viewMyRooms); // GET    /api/rooms/my-rooms
router.get("/my-rooms/:user_id", verifyToken, viewMyRooms); // GET    /api/rooms/my-rooms/:user_id
router.delete("/delete/:room_uid", verifyToken, removeRoom); // DELETE /api/rooms/:room_uid

// Room Members Array Management
router.post("/:room_uid/members", verifyToken, addMember); // POST   /api/rooms/:room_uid/members
router.delete("/:room_uid/members", verifyToken, removeMember); // DELETE /api/rooms/:room_uid/members (user_id in body or JWT)
router.delete("/:room_uid/members/:userId", verifyToken, removeMember); // DELETE /api/rooms/:room_uid/members/:userId

module.exports = router;
