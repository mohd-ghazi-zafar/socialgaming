const express = require("express");
const router = express.Router();

const {
    createNewGroup,
    viewMyGroups,
    viewGroupInfo,
    postGroupMessage,
    viewGroupHistory,
    addMembersToGroup,
    removeOrLeaveGroup,
    changeMemberRole,
    editGroupInfo,
    joinViaInvite,
    markGroupMessagesRead,
    reactToGroupMessage,
    editGroupChatMessage,
    removeGroupChatMessage,
    pinGroupChatMessage,
    searchMessagesInGroup
} = require("../../controller/chatController/groupChatController");

const uploadChatMedia = require("../../middleware/uploadprivatechat");
const { verifyToken } = require("../../middleware/jwtauthication");

// Mounted at /api/groupchat
router.post("/create", verifyToken, uploadChatMedia.single("group_image"), createNewGroup);
router.get("/my-groups", verifyToken, viewMyGroups);
router.post("/join/:inviteCode", verifyToken, joinViaInvite);

// Group Info & Member Management
router.get("/:groupId", verifyToken, viewGroupInfo);
router.put("/:groupId/update", verifyToken, uploadChatMedia.single("media"), editGroupInfo);
router.post("/:groupId/members", verifyToken, addMembersToGroup);
router.delete("/:groupId/members/:userId", verifyToken, removeOrLeaveGroup);
router.post("/:groupId/leave", verifyToken, removeOrLeaveGroup);
router.put("/:groupId/members/:userId/role", verifyToken, changeMemberRole);

// Group Messages (Text, Voice Notes, Media, Reactions, Edit, Pin, Delete, Search)
router.post(
    "/:groupId/send",
    verifyToken,
    uploadChatMedia.fields([
        { name: "media", maxCount: 1 },
        { name: "voice", maxCount: 1 }
    ]),
    postGroupMessage
);
router.get("/:groupId/messages", verifyToken, viewGroupHistory);
router.put("/:groupId/read", verifyToken, markGroupMessagesRead);
router.get("/:groupId/search", verifyToken, searchMessagesInGroup);

router.put("/message/:messageId/react", verifyToken, reactToGroupMessage);
router.put("/message/:messageId/edit", verifyToken, editGroupChatMessage);
router.put("/message/:messageId/pin", verifyToken, pinGroupChatMessage);
router.delete("/message/:messageId", verifyToken, removeGroupChatMessage);

module.exports = router;