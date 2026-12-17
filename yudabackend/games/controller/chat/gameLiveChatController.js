const {
    getGameSenderIdentity,
    sendGameMessage,
    getGameMessages,
    toggleGameMessageReaction,
    togglePinGameMessage,
    deleteGameMessage,
    clearGameMessages
} = require("../../../games/module/chat/gameLIveChatModule");


// 1. SEND GAME MESSAGE (TEXT, VOICE NOTE, STICKER, QUICK_CHAT, GIFT — NO IMAGE)
const postGameMessage = async (req, res) => {
    try {
        const userId = Number(req.user.id);
        const { gameUid } = req.params;
        const {
            player_uid,
            message_type,
            content,
            media_duration,
            waveform,
            reply_to_message_id,
            mentions
        } = req.body;

        const sender = await getGameSenderIdentity({ user_id: userId });
        if (!sender) {
            return res.status(403).json({ message: "Invalid user" });
        }

        const uploadedFile =
            req.file ||
            req.files?.voice?.[0] ||
            req.files?.media?.[0] ||
            null;

        // Explicitly block image uploads
        if (uploadedFile && uploadedFile.mimetype.startsWith("image/")) {
            return res.status(400).json({ message: "Image messages are not allowed in game chat" });
        }

        const allowedTypes = ["text", "voice", "sticker", "quick_chat", "gift"];
        if (message_type && !allowedTypes.includes(message_type)) {
            return res.status(400).json({ message: `Invalid message_type. Allowed: ${allowedTypes.join(", ")}` });
        }

        const msgType = message_type
            ? message_type
            : uploadedFile && uploadedFile.mimetype.startsWith("audio/")
            ? "voice"
            : "text";

        let mediaUrl = null;
        if (uploadedFile) {
            const baseUrl = `${req.protocol}://${req.get("host")}`;
            mediaUrl = `${baseUrl}/uploads/chat/${uploadedFile.filename}`;
        }

        if ((msgType === "text" || msgType === "quick_chat") && (!content || content.trim() === "")) {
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

        const savedMessage = await sendGameMessage({
            game_uid: gameUid,
            player_uid: player_uid || sender.user_uid,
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
            io.to(`game_${gameUid}`).emit("new_game_message", savedMessage);
        }

        return res.status(201).json({
            message: "Game message sent",
            data: savedMessage
        });
    } catch (err) {
        console.error("postGameMessage error:", err.message);
        return res.status(500).json({ message: "Server error", error: err.message });
    }
};


// 2. GET GAME CHAT HISTORY
const viewGameChatHistory = async (req, res) => {
    try {
        const userId = Number(req.user.id);
        const { gameUid } = req.params;
        const limit = parseInt(req.query.limit, 10) || 50;
        const offset = parseInt(req.query.offset, 10) || 0;

        const sender = await getGameSenderIdentity({ user_id: userId });
        if (!sender) {
            return res.status(403).json({ message: "Invalid user" });
        }

        const messages = await getGameMessages(gameUid, limit, offset);

        return res.status(200).json({
            message: "Game chat history fetched",
            game_uid: gameUid,
            my_user_uid: sender.user_uid,
            count: messages.length,
            messages
        });
    } catch (err) {
        console.error("viewGameChatHistory error:", err.message);
        return res.status(500).json({ message: "Server error", error: err.message });
    }
};


// 3. REACT TO GAME MESSAGE
const reactToGameMessage = async (req, res) => {
    try {
        const userId = Number(req.user.id);
        const { gameUid, messageId } = req.params;
        const { emoji, player_uid } = req.body;

        const sender = await getGameSenderIdentity({ user_id: userId });
        if (!sender) {
            return res.status(403).json({ message: "Invalid user" });
        }

        const reactorKey = player_uid || sender.user_uid || String(userId);
        const updated = await toggleGameMessageReaction(messageId, reactorKey, emoji || null);
        if (!updated) {
            return res.status(404).json({ message: "Message not found" });
        }

        const io = req.app.get("io");
        if (io) {
            io.to(`game_${gameUid}`).emit("game_message_reacted", {
                message_id: updated.id,
                reactions: updated.reactions
            });
        }

        return res.status(200).json({ message: "Reaction updated", data: updated });
    } catch (err) {
        console.error("reactToGameMessage error:", err.message);
        return res.status(500).json({ message: "Server error", error: err.message });
    }
};


// 4. PIN / UNPIN GAME MESSAGE
const pinGameMessage = async (req, res) => {
    try {
        const { gameUid, messageId } = req.params;

        const updated = await togglePinGameMessage(messageId);
        if (!updated) {
            return res.status(404).json({ message: "Message not found" });
        }

        const io = req.app.get("io");
        if (io) {
            io.to(`game_${gameUid}`).emit("game_message_pinned", {
                message_id: updated.id,
                is_pinned: updated.is_pinned
            });
        }

        return res.status(200).json({
            message: updated.is_pinned ? "Message pinned" : "Message unpinned",
            data: updated
        });
    } catch (err) {
        console.error("pinGameMessage error:", err.message);
        return res.status(500).json({ message: "Server error", error: err.message });
    }
};


// 5. DELETE GAME MESSAGE (SENDER OR HOST)
const removeGameMessage = async (req, res) => {
    try {
        const userId = Number(req.user.id);
        const { gameUid, messageId } = req.params;
        const isHost = Boolean(req.body?.is_host);

        const deleted = await deleteGameMessage(messageId, userId, isHost);
        if (!deleted) {
            return res.status(404).json({ message: "Message not found or unauthorized" });
        }

        const io = req.app.get("io");
        if (io) {
            io.to(`game_${gameUid}`).emit("game_message_deleted", {
                message_id: deleted.id,
                game_uid: gameUid
            });
        }

        return res.status(200).json({ message: "Message deleted", data: deleted });
    } catch (err) {
        console.error("removeGameMessage error:", err.message);
        return res.status(500).json({ message: "Server error", error: err.message });
    }
};


// 6. CLEAR GAME CHAT (OPTIONAL - ON MATCH END)
const clearGameChat = async (req, res) => {
    try {
        const { gameUid } = req.params;
        const deletedCount = await clearGameMessages(gameUid);

        const io = req.app.get("io");
        if (io) {
            io.to(`game_${gameUid}`).emit("game_chat_cleared", { game_uid: gameUid });
        }

        return res.status(200).json({
            message: "Game chat cleared",
            deleted_count: deletedCount
        });
    } catch (err) {
        console.error("clearGameChat error:", err.message);
        return res.status(500).json({ message: "Server error", error: err.message });
    }
};


module.exports = {
    postGameMessage,
    viewGameChatHistory,
    reactToGameMessage,
    pinGameMessage,
    removeGameMessage,
    clearGameChat
};