const crypto = require("crypto");
const {
    createGroup,
    getGroupDetails,
    getMemberRole,
    getUserGroups,
    addGroupMembers,
    removeGroupMember,
    updateMemberRole,
    updateGroupSettings,
    joinGroupByInviteCode,
    sendGroupMessage,
    getGroupMessages,
    markGroupRead,
    toggleGroupReaction,
    editGroupMessage,
    deleteGroupMessage,
    togglePinGroupMessage,
    searchGroupMessages
} = require("../../module/chat/groupChatModule");

const generateGroupUid = () => `GRP-${crypto.randomInt(100000, 999999)}-${new Date().getFullYear()}`;
const generateInviteCode = () => crypto.randomBytes(6).toString("hex");

const formatFileSize = (bytes) => {
    if (!bytes) return null;
    return bytes < 1024 * 1024
        ? `${(bytes / 1024).toFixed(1)} KB`
        : `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};


// 1. CREATE GROUP (FROM PRIVATE CHAT OR INBOX)
const createNewGroup = async (req, res) => {
    try {
        const createdBy = Number(req.user.id);
        const { name, description } = req.body;

        if (!name || name.trim() === "") {
            return res.status(400).json({ message: "Group name is required" });
        }

        // Parse member_ids (supports JSON array or comma-separated string from form-data)
        let memberIds = [];
        if (req.body.member_ids) {
            if (Array.isArray(req.body.member_ids)) {
                memberIds = req.body.member_ids;
            } else {
                try {
                    memberIds = JSON.parse(req.body.member_ids);
                } catch (_) {
                    memberIds = String(req.body.member_ids).split(",").map((id) => id.trim());
                }
            }
        }

        const uploadedIcon = req.file || req.files?.media?.[0] || req.files?.group_image?.[0] || null;
        let groupImageUrl = null;
        if (uploadedIcon) {
            const baseUrl = `${req.protocol}://${req.get("host")}`;
            groupImageUrl = `${baseUrl}/uploads/chat/${uploadedIcon.filename}`;
        }

        const group = await createGroup({
            group_uid: generateGroupUid(),
            name: name.trim(),
            description: description ? description.trim() : null,
            group_image: groupImageUrl,
            created_by: createdBy,
            invite_code: generateInviteCode(),
            member_ids: memberIds
        });

        // Notify all added members via Socket.IO
        const io = req.app.get("io");
        if (io && group?.members) {
            group.members.forEach((m) => {
                io.to(`user_${m.user_id}`).emit("group_created", group);
            });
        }

        return res.status(201).json({
            message: "Group created successfully",
            group
        });
    } catch (err) {
        console.error("createNewGroup error:", err.message);
        return res.status(500).json({ message: "Server error", error: err.message });
    }
};


// 2. GET ALL GROUPS FOR LOGGED-IN USER
const viewMyGroups = async (req, res) => {
    try {
        const groups = await getUserGroups(req.user.id);
        return res.status(200).json({
            message: "Groups fetched successfully",
            count: groups.length,
            groups
        });
    } catch (err) {
        console.error("viewMyGroups error:", err.message);
        return res.status(500).json({ message: "Server error", error: err.message });
    }
};


// 3. GET GROUP DETAILS & MEMBERS
const viewGroupInfo = async (req, res) => {
    try {
        const group = await getGroupDetails(req.params.groupId);
        if (!group) return res.status(404).json({ message: "Group not found" });

        const membership = await getMemberRole(group.id, req.user.id);
        if (!membership) return res.status(403).json({ message: "You are not a member of this group" });

        return res.status(200).json({ message: "Group details fetched", group });
    } catch (err) {
        console.error("viewGroupInfo error:", err.message);
        return res.status(500).json({ message: "Server error", error: err.message });
    }
};


// 4. SEND GROUP MESSAGE (TEXT, VOICE NOTE, IMAGE, VIDEO, FILE, MENTIONS)
const postGroupMessage = async (req, res) => {
    try {
        const senderId = Number(req.user.id);
        const group = await getGroupDetails(req.params.groupId);
        if (!group) return res.status(404).json({ message: "Group not found" });

        const membership = await getMemberRole(group.id, senderId);
        if (!membership) return res.status(403).json({ message: "You are not a member of this group" });

        if (group.only_admins_can_send && membership.role === "member") {
            return res.status(403).json({ message: "Only admins can send messages in this group" });
        }

        const { message_type, content, media_duration, waveform, reply_to_message_id, mentions } = req.body;

        const uploadedFile =
            req.file ||
            req.files?.media?.[0] ||
            req.files?.voice?.[0] ||
            null;

        const allowedTypes = ["text", "voice", "image", "video", "file", "sticker"];
        const msgType = message_type && allowedTypes.includes(message_type)
            ? message_type
            : uploadedFile
            ? uploadedFile.mimetype.startsWith("audio/")
                ? "voice"
                : "file"
            : "text";

        let mediaUrl = null;
        let fileName = null;
        let fileSize = null;

        if (uploadedFile) {
            const baseUrl = `${req.protocol}://${req.get("host")}`;
            mediaUrl = `${baseUrl}/uploads/chat/${uploadedFile.filename}`;
            fileName = uploadedFile.originalname;
            fileSize = formatFileSize(uploadedFile.size);
        }

        if (msgType === "text" && (!content || content.trim() === "")) {
            return res.status(400).json({ message: "Message content cannot be empty" });
        }

        let parsedWaveform = [];
        if (waveform) {
            try { parsedWaveform = typeof waveform === "string" ? JSON.parse(waveform) : waveform; } catch (_) {}
        }

        let parsedMentions = [];
        if (mentions) {
            try { parsedMentions = typeof mentions === "string" ? JSON.parse(mentions) : mentions; } catch (_) {}
        }

        const savedMessage = await sendGroupMessage({
            group_id: group.id,
            sender_id: senderId,
            message_type: msgType,
            content: content ? content.trim() : null,
            media_url: mediaUrl,
            media_duration: media_duration ? parseInt(media_duration, 10) : null,
            waveform: parsedWaveform,
            file_name: fileName,
            file_size: fileSize,
            reply_to_message_id: reply_to_message_id ? parseInt(reply_to_message_id, 10) : null,
            mentions: parsedMentions
        });

        // Emit live to everyone inside `group_${group.id}` and each member's personal room
        const io = req.app.get("io");
        if (io) {
            io.to(`group_${group.id}`).emit("new_group_message", savedMessage);
            group.members.forEach((m) => {
                if (Number(m.user_id) !== senderId) {
                    io.to(`user_${m.user_id}`).emit("group_inbox_updated", {
                        group_id: group.id,
                        group_uid: group.group_uid,
                        message: savedMessage
                    });
                }
            });
        }

        return res.status(201).json({
            message: msgType === "voice" ? "Group voice note sent" : "Group message sent",
            data: savedMessage
        });
    } catch (err) {
        console.error("postGroupMessage error:", err.message);
        return res.status(500).json({ message: "Server error", error: err.message });
    }
};


// 5. GET GROUP CHAT HISTORY
const viewGroupHistory = async (req, res) => {
    try {
        const userId = Number(req.user.id);
        const group = await getGroupDetails(req.params.groupId);
        if (!group) return res.status(404).json({ message: "Group not found" });

        const membership = await getMemberRole(group.id, userId);
        if (!membership) return res.status(403).json({ message: "Access denied" });

        const limit = parseInt(req.query.limit, 10) || 50;
        const offset = parseInt(req.query.offset, 10) || 0;
        const messages = await getGroupMessages(group.id, userId, limit, offset);

        return res.status(200).json({
            message: "Group history fetched",
            group_id: group.id,
            group_uid: group.group_uid,
            count: messages.length,
            messages
        });
    } catch (err) {
        console.error("viewGroupHistory error:", err.message);
        return res.status(500).json({ message: "Server error", error: err.message });
    }
};


// 6. ADD MEMBERS (ADMIN / OWNER ONLY)
const addMembersToGroup = async (req, res) => {
    try {
        const actorId = Number(req.user.id);
        const group = await getGroupDetails(req.params.groupId);
        if (!group) return res.status(404).json({ message: "Group not found" });

        const actor = await getMemberRole(group.id, actorId);
        if (!actor || actor.role === "member") {
            return res.status(403).json({ message: "Only group admins can add members" });
        }

        const { user_ids } = req.body;
        if (!Array.isArray(user_ids) || user_ids.length === 0) {
            return res.status(400).json({ message: "user_ids array is required" });
        }

        const added = await addGroupMembers(group.id, actorId, user_ids);
        const updatedGroup = await getGroupDetails(group.id);

        const io = req.app.get("io");
        if (io) {
            io.to(`group_${group.id}`).emit("group_updated", updatedGroup);
            added.forEach((uid) => io.to(`user_${uid}`).emit("group_created", updatedGroup));
        }

        return res.status(200).json({ message: "Members added", added_user_ids: added, group: updatedGroup });
    } catch (err) {
        console.error("addMembersToGroup error:", err.message);
        return res.status(500).json({ message: "Server error", error: err.message });
    }
};


// 7. REMOVE MEMBER OR LEAVE GROUP
const removeOrLeaveGroup = async (req, res) => {
    try {
        const actorId = Number(req.user.id);
        const targetUserId = Number(req.params.userId || actorId);
        const isSelfLeave = actorId === targetUserId;

        const group = await getGroupDetails(req.params.groupId);
        if (!group) return res.status(404).json({ message: "Group not found" });

        const actor = await getMemberRole(group.id, actorId);
        if (!actor) return res.status(403).json({ message: "Not a member" });

        if (!isSelfLeave && actor.role === "member") {
            return res.status(403).json({ message: "Only admins can remove members" });
        }

        const result = await removeGroupMember(group.id, actorId, targetUserId, isSelfLeave);
        if (!result) return res.status(404).json({ message: "Member not found in group" });

        const io = req.app.get("io");
        if (io) {
            io.to(`group_${group.id}`).emit("new_group_message", result.systemMessage);
            io.to(`user_${targetUserId}`).emit("removed_from_group", { group_id: group.id });
        }

        return res.status(200).json({
            message: isSelfLeave ? "You left the group" : "Member removed from group"
        });
    } catch (err) {
        console.error("removeOrLeaveGroup error:", err.message);
        return res.status(500).json({ message: "Server error", error: err.message });
    }
};


// 8. PROMOTE / DEMOTE ADMIN (OWNER ONLY)
const changeMemberRole = async (req, res) => {
    try {
        const actorId = Number(req.user.id);
        const targetUserId = Number(req.params.userId);
        const { role } = req.body; // 'admin' or 'member'

        if (!["admin", "member"].includes(role)) {
            return res.status(400).json({ message: "Role must be 'admin' or 'member'" });
        }

        const group = await getGroupDetails(req.params.groupId);
        if (!group) return res.status(404).json({ message: "Group not found" });

        const actor = await getMemberRole(group.id, actorId);
        if (!actor || actor.role !== "owner") {
            return res.status(403).json({ message: "Only group owner can promote/demote admins" });
        }

        const updated = await updateMemberRole(group.id, targetUserId, role);
        if (!updated) return res.status(404).json({ message: "Member not found or cannot change owner role" });

        const io = req.app.get("io");
        if (io) {
            io.to(`group_${group.id}`).emit("member_role_updated", {
                group_id: group.id,
                user_id: targetUserId,
                role
            });
        }

        return res.status(200).json({ message: `Member role updated to ${role}`, data: updated });
    } catch (err) {
        console.error("changeMemberRole error:", err.message);
        return res.status(500).json({ message: "Server error", error: err.message });
    }
};


// 9. UPDATE GROUP INFO & PERMISSIONS
const editGroupInfo = async (req, res) => {
    try {
        const actorId = Number(req.user.id);
        const group = await getGroupDetails(req.params.groupId);
        if (!group) return res.status(404).json({ message: "Group not found" });

        const actor = await getMemberRole(group.id, actorId);
        if (!actor) return res.status(403).json({ message: "Not a member" });

        if (group.only_admins_can_edit_info && actor.role === "member") {
            return res.status(403).json({ message: "Only admins can edit group info" });
        }

        let groupImageUrl = null;
        const uploadedIcon = req.file || req.files?.media?.[0] || null;
        if (uploadedIcon) {
            const baseUrl = `${req.protocol}://${req.get("host")}`;
            groupImageUrl = `${baseUrl}/uploads/chat/${uploadedIcon.filename}`;
        }

        const updated = await updateGroupSettings(group.id, {
            name: req.body.name,
            description: req.body.description,
            group_image: groupImageUrl,
            only_admins_can_send: req.body.only_admins_can_send,
            only_admins_can_edit_info: req.body.only_admins_can_edit_info
        });

        const io = req.app.get("io");
        if (io) io.to(`group_${group.id}`).emit("group_updated", updated);

        return res.status(200).json({ message: "Group updated", group: updated });
    } catch (err) {
        console.error("editGroupInfo error:", err.message);
        return res.status(500).json({ message: "Server error", error: err.message });
    }
};


// 10. JOIN VIA INVITE LINK
const joinViaInvite = async (req, res) => {
    try {
        const group = await joinGroupByInviteCode(req.params.inviteCode, req.user.id);
        if (!group) return res.status(404).json({ message: "Invalid invite link" });

        const io = req.app.get("io");
        if (io) io.to(`group_${group.id}`).emit("group_updated", group);

        return res.status(200).json({ message: "Joined group successfully", group });
    } catch (err) {
        console.error("joinViaInvite error:", err.message);
        return res.status(500).json({ message: "Server error", error: err.message });
    }
};


// 11. MARK READ, REACT, EDIT, DELETE, PIN, SEARCH
const markGroupMessagesRead = async (req, res) => {
    try {
        const readerId = Number(req.user.id);
        const group = await getGroupDetails(req.params.groupId);
        if (!group) return res.status(404).json({ message: "Group not found" });

        const readIds = await markGroupRead(group.id, readerId);
        const io = req.app.get("io");
        if (io && readIds.length > 0) {
            io.to(`group_${group.id}`).emit("group_messages_read", {
                group_id: group.id,
                reader_id: readerId,
                read_message_ids: readIds
            });
        }
        return res.status(200).json({ message: "Group messages marked read", read_message_ids: readIds });
    } catch (err) {
        return res.status(500).json({ message: "Server error", error: err.message });
    }
};

const reactToGroupMessage = async (req, res) => {
    try {
        const updated = await toggleGroupReaction(req.params.messageId, req.user.id, req.body.emoji || null);
        if (!updated) return res.status(404).json({ message: "Message not found" });

        const io = req.app.get("io");
        if (io) {
            io.to(`group_${updated.group_id}`).emit("group_message_reacted", {
                message_id: updated.id,
                reactions: updated.reactions
            });
        }
        return res.status(200).json({ message: "Reaction updated", data: updated });
    } catch (err) {
        return res.status(500).json({ message: "Server error", error: err.message });
    }
};

const editGroupChatMessage = async (req, res) => {
    try {
        const { content } = req.body;
        if (!content || content.trim() === "") return res.status(400).json({ message: "Content required" });

        const updated = await editGroupMessage(req.params.messageId, req.user.id, content.trim());
        if (!updated) return res.status(404).json({ message: "Message not found or unauthorized" });

        const io = req.app.get("io");
        if (io) io.to(`group_${updated.group_id}`).emit("group_message_edited", updated);

        return res.status(200).json({ message: "Message edited", data: updated });
    } catch (err) {
        return res.status(500).json({ message: "Server error", error: err.message });
    }
};

const removeGroupChatMessage = async (req, res) => {
    try {
        const userId = Number(req.user.id);
        const forEveryone = req.query.forEveryone === "true" || req.body?.forEveryone === true;
        const isAdminOrOwner = req.body?.isAdmin === true;

        const deleted = await deleteGroupMessage(req.params.messageId, userId, isAdminOrOwner, forEveryone);
        if (!deleted) return res.status(404).json({ message: "Message not found or unauthorized" });

        const io = req.app.get("io");
        if (io && forEveryone) {
            io.to(`group_${deleted.group_id}`).emit("group_message_deleted", {
                message_id: deleted.id,
                group_id: deleted.group_id
            });
        }
        return res.status(200).json({ message: "Message deleted", data: deleted });
    } catch (err) {
        return res.status(500).json({ message: "Server error", error: err.message });
    }
};

const pinGroupChatMessage = async (req, res) => {
    try {
        const updated = await togglePinGroupMessage(req.params.messageId);
        if (!updated) return res.status(404).json({ message: "Message not found" });

        const io = req.app.get("io");
        if (io) {
            io.to(`group_${updated.group_id}`).emit("group_message_pinned", {
                message_id: updated.id,
                is_pinned: updated.is_pinned
            });
        }
        return res.status(200).json({ message: updated.is_pinned ? "Pinned" : "Unpinned", data: updated });
    } catch (err) {
        return res.status(500).json({ message: "Server error", error: err.message });
    }
};

const searchMessagesInGroup = async (req, res) => {
    try {
        const group = await getGroupDetails(req.params.groupId);
        if (!group) return res.status(404).json({ message: "Group not found" });

        const results = await searchGroupMessages(group.id, req.user.id, req.query.q?.trim() || "");
        return res.status(200).json({ count: results.length, messages: results });
    } catch (err) {
        return res.status(500).json({ message: "Server error", error: err.message });
    }
};

module.exports = {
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
};