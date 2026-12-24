const { getRequesterRoles } = require("../../module/Room/roomModule");
const {
    getRoomMemberIdentity,
    sendRoomMessage,
    getRoomMessages,
    toggleRoomMessageReaction,
    togglePinRoomMessage,
    deleteRoomMessage,
    getRoomAudioStageState
} = require("../../module/Room/roomLiveChatModule");


// 1. SEND ROOM MESSAGE (TEXT, VOICE NOTE, IMAGE, STICKER, GIFT)
const postRoomMessage = async (req, res) => {
    try {
        const userId = Number(req.user.id);
        const { roomUid } = req.params;
        const {
            room_member_uid,
            message_type,
            content,
            media_duration,
            waveform,
            reply_to_message_id,
            mentions
        } = req.body;

        // Verify membership & resolve room_member_uid
        const member = await getRoomMemberIdentity(roomUid, {
            user_id: userId,
            room_member_uid: room_member_uid || null
        });

        if (!member) {
            return res.status(403).json({ message: "You are not a member of this room" });
        }

        const uploadedFile =
            req.file ||
            req.files?.media?.[0] ||
            req.files?.voice?.[0] ||
            null;

        const allowedTypes = ["text", "voice", "image", "sticker", "gift"];
        const msgType = message_type && allowedTypes.includes(message_type)
            ? message_type
            : uploadedFile
            ? uploadedFile.mimetype.startsWith("audio/")
                ? "voice"
                : "image"
            : "text";

        let mediaUrl = null;
        if (uploadedFile) {
            const baseUrl = `${req.protocol}://${req.get("host")}`;
            mediaUrl = `${baseUrl}/uploads/chat/${uploadedFile.filename}`;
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

        const savedMessage = await sendRoomMessage({
            room_uid: roomUid,
            room_member_uid: member.room_member_uid,
            sender_user_id: userId,
            message_type: msgType,
            content: content ? content.trim() : null,
            media_url: mediaUrl,
            media_duration: media_duration ? parseInt(media_duration, 10) : null,
            waveform: parsedWaveform,
            reply_to_message_id: reply_to_message_id ? parseInt(reply_to_message_id, 10) : null,
            mentions: parsedMentions
        });

        const io = req.app.get("io");
        if (io) {
            io.to(`room_${roomUid}`).emit("new_room_message", savedMessage);
        }

        return res.status(201).json({
            message: "Room message sent",
            data: savedMessage
        });
    } catch (err) {
        console.error("postRoomMessage error:", err.message);
        return res.status(500).json({ message: "Server error", error: err.message });
    }
};


// 2. GET ROOM CHAT HISTORY
const viewRoomChatHistory = async (req, res) => {
    try {
        const userId = Number(req.user.id);
        const { roomUid } = req.params;
        const limit = parseInt(req.query.limit, 10) || 50;
        const offset = parseInt(req.query.offset, 10) || 0;

        const member = await getRoomMemberIdentity(roomUid, { user_id: userId });
        if (!member) {
            return res.status(403).json({ message: "You must join the room to view chat history" });
        }

        const messages = await getRoomMessages(roomUid, limit, offset);

        return res.status(200).json({
            message: "Room chat history fetched",
            room_uid: roomUid,
            my_room_member_uid: member.room_member_uid,
            count: messages.length,
            messages
        });
    } catch (err) {
        console.error("viewRoomChatHistory error:", err.message);
        return res.status(500).json({ message: "Server error", error: err.message });
    }
};


// 3. REACT TO ROOM MESSAGE (USING room_member_uid)
const reactToRoomMessage = async (req, res) => {
    try {
        const userId = Number(req.user.id);
        const { roomUid, messageId } = req.params;
        const { emoji } = req.body;

        const member = await getRoomMemberIdentity(roomUid, { user_id: userId });
        if (!member) {
            return res.status(403).json({ message: "Not a member of this room" });
        }

        const updated = await toggleRoomMessageReaction(messageId, member.room_member_uid, emoji || null);
        if (!updated) {
            return res.status(404).json({ message: "Message not found" });
        }

        const io = req.app.get("io");
        if (io) {
            io.to(`room_${roomUid}`).emit("room_message_reacted", {
                message_id: updated.id,
                reactions: updated.reactions
            });
        }

        return res.status(200).json({ message: "Reaction updated", data: updated });
    } catch (err) {
        console.error("reactToRoomMessage error:", err.message);
        return res.status(500).json({ message: "Server error", error: err.message });
    }
};


// 4. PIN / UNPIN ROOM MESSAGE (GROUP LEADER OR SPECIAL MEMBER)
const pinRoomMessage = async (req, res) => {
    try {
        const userId = Number(req.user.id);
        const { roomUid, messageId } = req.params;

        const roles = await getRequesterRoles(roomUid, userId);
        if (!roles.isSpecialMember && !roles.isGroupLeader) {
            return res.status(403).json({ message: "Only room host or group leader can pin messages" });
        }

        const updated = await togglePinRoomMessage(messageId);
        if (!updated) return res.status(404).json({ message: "Message not found" });

        const io = req.app.get("io");
        if (io) {
            io.to(`room_${roomUid}`).emit("room_message_pinned", {
                message_id: updated.id,
                is_pinned: updated.is_pinned
            });
        }

        return res.status(200).json({
            message: updated.is_pinned ? "Message pinned" : "Message unpinned",
            data: updated
        });
    } catch (err) {
        console.error("pinRoomMessage error:", err.message);
        return res.status(500).json({ message: "Server error", error: err.message });
    }
};


// 5. DELETE ROOM MESSAGE (SENDER OR ROOM HOST/LEADER)
const removeRoomMessage = async (req, res) => {
    try {
        const userId = Number(req.user.id);
        const { roomUid, messageId } = req.params;

        const member = await getRoomMemberIdentity(roomUid, { user_id: userId });
        if (!member) return res.status(403).json({ message: "Not a member of this room" });

        const roles = await getRequesterRoles(roomUid, userId);
        const isLeaderOrSpecial = roles.isSpecialMember || roles.isGroupLeader;

        const deleted = await deleteRoomMessage(messageId, member.room_member_uid, isLeaderOrSpecial);
        if (!deleted) {
            return res.status(404).json({ message: "Message not found or unauthorized" });
        }

        const io = req.app.get("io");
        if (io) {
            io.to(`room_${roomUid}`).emit("room_message_deleted", {
                message_id: deleted.id,
                room_uid: roomUid
            });
        }

        return res.status(200).json({ message: "Message deleted", data: deleted });
    } catch (err) {
        console.error("removeRoomMessage error:", err.message);
        return res.status(500).json({ message: "Server error", error: err.message });
    }
};


// 6. GET LIVE AUDIO STAGE & SEATS STATE
const viewRoomAudioStage = async (req, res) => {
    try {
        const { roomUid } = req.params;
        const stage = await getRoomAudioStageState(roomUid);

        if (!stage) {
            return res.status(404).json({ message: "Room not found" });
        }

        return res.status(200).json({
            message: "Live audio stage state fetched",
            data: stage
        });
    } catch (err) {
        console.error("viewRoomAudioStage error:", err.message);
        return res.status(500).json({ message: "Server error", error: err.message });
    }
};


module.exports = {
    postRoomMessage,
    viewRoomChatHistory,
    reactToRoomMessage,
    pinRoomMessage,
    removeRoomMessage,
    viewRoomAudioStage
};