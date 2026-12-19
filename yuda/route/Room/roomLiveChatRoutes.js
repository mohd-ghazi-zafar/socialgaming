const express = require("express");
const router = express.Router();

const {
    postRoomMessage,
    viewRoomChatHistory,
    reactToRoomMessage,
    pinRoomMessage,
    removeRoomMessage,
    viewRoomAudioStage
} = require("../../controller/Room/roomLiveChatController");

const uploadRoomMedia = require("../../middleware/uploadlivechat");
const { verifyToken } = require("../../middleware/jwtauthication");

// Mounted at /api/roomlive
router.get("/:roomUid/stage", verifyToken, viewRoomAudioStage);
router.get("/:roomUid/messages", verifyToken, viewRoomChatHistory);

router.post(
    "/:roomUid/send",
    verifyToken,
    uploadRoomMedia.fields([
        { name: "media", maxCount: 1 },
        { name: "voice", maxCount: 1 }
    ]),
    postRoomMessage
);

router.put("/:roomUid/message/:messageId/react", verifyToken, reactToRoomMessage);
router.put("/:roomUid/message/:messageId/pin", verifyToken, pinRoomMessage);
router.delete("/:roomUid/message/:messageId", verifyToken, removeRoomMessage);

module.exports = router;