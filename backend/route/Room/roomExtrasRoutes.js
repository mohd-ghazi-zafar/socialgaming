const express = require("express"); //ghazi added
const router = express.Router(); //ghazi added
const { verifyToken } = require("../../middleware/jwtauthication"); //ghazi added
const { //ghazi added
    listGifts, //ghazi added
    sendRoomGift, //ghazi added
    listRoomSponsors, //ghazi added
    grabRoomLuckyBag, //ghazi added
    rollLuckyDraw, //ghazi added
    listUserBackpack, //ghazi added
    fetchRoomSettings, //ghazi added
    patchRoomSettings, //ghazi added
    renameRoom, //ghazi added
    listAdminRecords, //ghazi added
    listAdminPermissions, //ghazi added
    patchAdminPermission, //ghazi added
    listActivities, //ghazi added
    subscribeActivity //ghazi added
} = require("../../controller/Room/roomExtrasController"); //ghazi added

// Gift catalog & backpack //ghazi added
router.get("/gifts", listGifts); //ghazi added
router.get("/backpack", verifyToken, listUserBackpack); //ghazi added

// Club / Tribe activities //ghazi added
router.get("/activities", verifyToken, listActivities); //ghazi added
router.post("/activities/:activityId/subscribe", verifyToken, subscribeActivity); //ghazi added

// Per-room gifts, lucky bag, draw & sponsors //ghazi added
router.post("/:roomUid/gifts/send", verifyToken, sendRoomGift); //ghazi added
router.get("/:roomUid/sponsors", verifyToken, listRoomSponsors); //ghazi added
router.post("/:roomUid/lucky-bag/grab", verifyToken, grabRoomLuckyBag); //ghazi added
router.post("/:roomUid/lucky-draw", verifyToken, rollLuckyDraw); //ghazi added

// Per-room settings, rename, admin records & permissions //ghazi added
router.get("/:roomUid/settings", verifyToken, fetchRoomSettings); //ghazi added
router.patch("/:roomUid/settings", verifyToken, patchRoomSettings); //ghazi added
router.patch("/:roomUid/rename", verifyToken, renameRoom); //ghazi added
router.get("/:roomUid/admin-records", verifyToken, listAdminRecords); //ghazi added
router.get("/:roomUid/admin-permissions", verifyToken, listAdminPermissions); //ghazi added
router.patch("/:roomUid/admin-permissions", verifyToken, patchAdminPermission); //ghazi added

module.exports = router; //ghazi added
