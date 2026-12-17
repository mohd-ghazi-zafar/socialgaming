const express = require("express");
const router = express.Router();

const {
    postGameMessage,
    viewGameChatHistory,
    reactToGameMessage,
    pinGameMessage,
    removeGameMessage,
    clearGameChat
} = require("../../controller/chat/gameLiveChatController");

const uploadGameMedia = require("../../../middleware/uploadgamelivechat");
const { verifyToken } = require("../../../middleware/jwtauthication");

// Mounted at /api/gamelive
router.get("/:gameUid/messages", verifyToken, viewGameChatHistory);

router.post(
    "/:gameUid/send",
    verifyToken,
    uploadGameMedia.fields([
        { name: "voice", maxCount: 1 },
        { name: "media", maxCount: 1 }
    ]),
    postGameMessage
);

router.put("/:gameUid/message/:messageId/react", verifyToken, reactToGameMessage);
router.put("/:gameUid/message/:messageId/pin", verifyToken, pinGameMessage);
router.delete("/:gameUid/message/:messageId", verifyToken, removeGameMessage);
router.delete("/:gameUid/clear", verifyToken, clearGameChat);

module.exports = router;