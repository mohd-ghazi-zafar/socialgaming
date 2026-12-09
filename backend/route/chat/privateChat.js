// // // routes/ChatRoutes.js
// // const express = require("express");
// // const router = express.Router();

// // const {
// //     startOrGetChat,
// //     viewInbox,
// //     sendChatMessage,
// //     viewChatHistory,
// //     markChatAsRead,
// //     reactToMessage,
// //     editChatMessage,
// //     removeChatMessage,
// //     pinChatMessage,
// //     searchMessagesInChat
// // } = require("../../controller/chatController/privateChatController");

// // const uploadChatMedia = require("../../middleware/uploadprivatechat"); // Multer middleware saving to uploads/chat
// // const { verifyToken } = require("../../middleware/jwtauthication");


// // // =====================================================
// // // CHAT ROUTES (/api/chat)
// // // =====================================================

// // // Inbox & Room Management
// // router.get("/inbox", verifyToken, viewInbox);                                               // GET    /api/chat/inbox
// // router.post("/start/:receiverId", verifyToken, startOrGetChat);                             // POST   /api/chat/start/:receiverId

// // // Message Actions (Edit, React, Pin, Delete)
// // router.put("/message/:messageId/react", verifyToken, reactToMessage);                       // PUT    /api/chat/message/:messageId/react
// // router.put("/message/:messageId/edit", verifyToken, editChatMessage);                       // PUT    /api/chat/message/:messageId/edit
// // router.put("/message/:messageId/pin", verifyToken, pinChatMessage);                         // PUT    /api/chat/message/:messageId/pin
// // router.delete("/message/:messageId", verifyToken, removeChatMessage);                       // DELETE /api/chat/message/:messageId?forEveryone=true

// // // Room Messages, History, Read Receipts & Search
// // router.post("/:chatId/send", verifyToken, uploadChatMedia.single("media"), sendChatMessage); // POST   /api/chat/:chatId/send
// // router.get("/:chatId/messages", verifyToken, viewChatHistory);                              // GET    /api/chat/:chatId/messages?limit=50&offset=0
// // router.put("/:chatId/read", verifyToken, markChatAsRead);                                   // PUT    /api/chat/:chatId/read
// // router.get("/:chatId/search", verifyToken, searchMessagesInChat);                           // GET    /api/chat/:chatId/search?q=keyword

// // module.exports = router;



// const express = require("express");
// const router = express.Router();

// const {
//     startOrGetChat,
//     viewInbox,
//     sendChatMessage,
//     viewChatHistory,
//     markChatAsRead,
//     reactToMessage,
//     editChatMessage,
//     removeChatMessage,
//     pinChatMessage,
//     searchMessagesInChat
// } = require("../../controller/chatController/privateChatController");

// const uploadChatMedia = require("../../middleware/uploadprivatechat");
// const { verifyToken } = require("../../middleware/jwtauthication");

// // Mounted at /api/chatroute in app.js
// router.get("/inbox", verifyToken, viewInbox);
// router.post("/start/:receiverId", verifyToken, startOrGetChat);

// router.put("/message/:messageId/react", verifyToken, reactToMessage);
// router.put("/message/:messageId/edit", verifyToken, editChatMessage);
// router.put("/message/:messageId/pin", verifyToken, pinChatMessage);
// router.delete("/message/:messageId", verifyToken, removeChatMessage);

// router.post("/:chatId/send", verifyToken, uploadChatMedia.single("media"), sendChatMessage);
// router.get("/:chatId/messages", verifyToken, viewChatHistory);
// router.put("/:chatId/read", verifyToken, markChatAsRead);
// router.get("/:chatId/search", verifyToken, searchMessagesInChat);

// module.exports = router;


const express = require("express");
const router = express.Router();

const {
    startOrGetChat,
    viewInbox,
    fetchUserOnlineStatus,
    sendChatMessage,
    sendVoiceNote,
    voiceNotePlayed,
    viewChatHistory,
    markChatAsRead,
    reactToMessage,
    editChatMessage,
    removeChatMessage,
    pinChatMessage,
    searchMessagesInChat
} = require("../../controller/chatController/privateChatController");

const uploadChatMedia = require("../../middleware/uploadprivatechat");
const { verifyToken } = require("../../middleware/jwtauthication");

// Mounted at /api/chatroute
router.get("/inbox", verifyToken, viewInbox);
router.get("/status/:userId", verifyToken, fetchUserOnlineStatus);
router.post("/start/:receiverId", verifyToken, startOrGetChat);

// Message & Voice Note Actions
router.put("/message/:messageId/played", verifyToken, voiceNotePlayed);
router.put("/message/:messageId/react", verifyToken, reactToMessage);
router.put("/message/:messageId/edit", verifyToken, editChatMessage);
router.put("/message/:messageId/pin", verifyToken, pinChatMessage);
router.delete("/message/:messageId", verifyToken, removeChatMessage);

// Send Voice Note, General Media/Text, History, Read & Search
router.post("/:chatId/voice", verifyToken, uploadChatMedia.single("voice"), sendVoiceNote);
// router.post("/:chatId/send", verifyToken, uploadChatMedia.single("media"), sendChatMessage);

router.post(
    "/:chatId/send",
    verifyToken,
    uploadChatMedia.fields([
        { name: "media", maxCount: 1 },
        { name: "voice", maxCount: 1 }
    ]),
    sendChatMessage
);
router.get("/:chatId/messages", verifyToken, viewChatHistory);
router.put("/:chatId/read", verifyToken, markChatAsRead);
router.get("/:chatId/search", verifyToken, searchMessagesInChat);

module.exports = router;