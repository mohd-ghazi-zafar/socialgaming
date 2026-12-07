// // // controller/chatController.js
// // const crypto = require("crypto");
// // const {
// //     getOrCreateChat,
// //     getChatById,
// //     getUserChats,
// //     sendMessage,
// //     getChatMessages,
// //     markMessagesRead,
// //     toggleMessageReaction,
// //     editMessage,
// //     deleteMessage,
// //     togglePinMessage,
// //     searchChatMessages
// // } = require("../../module/chat/privateChatModule");

// // // Helper: Generate Unique Chat Room ID (e.g., CHAT-482910-2026)
// // const generateChatUid = () => {
// //     const year = new Date().getFullYear();
// //     const randomDigits = crypto.randomInt(100000, 999999);
// //     return `CHAT-${randomDigits}-${year}`;
// // };

// // // Helper: Format file size in KB / MB
// // const formatFileSize = (bytes) => {
// //     if (!bytes) return null;
// //     if (bytes < 1024 * 1024) {
// //         return `${(bytes / 1024).toFixed(1)} KB`;
// //     }
// //     return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
// // };


// // // =====================================================
// // // 1. START OR GET 1-ON-1 CHAT ROOM WITH ANOTHER PLAYER
// // // POST /api/chat/start/:receiverId
// // // =====================================================
// // const startOrGetChat = async (req, res) => {
// //     try {
// //         const senderId = req.user.id;
// //         const receiverId = req.params.receiverId;

// //         if (!receiverId) {
// //             return res.status(400).json({
// //                 message: "Receiver player ID is required"
// //             });
// //         }

// //         if (Number(senderId) === Number(receiverId)) {
// //             return res.status(400).json({
// //                 message: "You cannot start a chat with yourself"
// //             });
// //         }

// //         const chatUid = generateChatUid();
// //         const chat = await getOrCreateChat(senderId, receiverId, chatUid);

// //         return res.status(200).json({
// //             message: "Chat room ready",
// //             chat
// //         });
// //     } catch (err) {
// //         console.error("startOrGetChat error:", err.message);

// //         if (err.code === "23503") {
// //             return res.status(404).json({
// //                 message: "Player not found"
// //             });
// //         }

// //         return res.status(500).json({
// //             message: "Server error",
// //             error: err.message
// //         });
// //     }
// // };


// // // =====================================================
// // // 2. GET USER'S INBOX (ALL CONVERSATIONS)
// // // GET /api/chat/inbox
// // // =====================================================
// // const viewInbox = async (req, res) => {
// //     try {
// //         const userId = req.user.id;

// //         const chats = await getUserChats(userId);

// //         return res.status(200).json({
// //             message: "Inbox fetched successfully",
// //             count: chats.length,
// //             chats
// //         });
// //     } catch (err) {
// //         console.error("viewInbox error:", err.message);
// //         return res.status(500).json({
// //             message: "Server error",
// //             error: err.message
// //         });
// //     }
// // };


// // // =====================================================
// // // 3. SEND MESSAGE (TEXT, EMOJI, VOICE, IMAGE, VIDEO, FILE)
// // // POST /api/chat/:chatId/send
// // // =====================================================
// // const sendChatMessage = async (req, res) => {
// //     try {
// //         const senderId = Number(req.user.id);
// //         const chatIdentifier = req.params.chatId;
// //         const {
// //             message_type,
// //             content,
// //             media_duration,
// //             reply_to_message_id
// //         } = req.body;

// //         const chat = await getChatById(chatIdentifier);
// //         if (!chat) {
// //             return res.status(404).json({
// //                 message: "Chat room not found"
// //             });
// //         }

// //         // Verify sender belongs to this private chat
// //         if (Number(chat.user1_id) !== senderId && Number(chat.user2_id) !== senderId) {
// //             return res.status(403).json({
// //                 message: "Access denied to this chat room"
// //             });
// //         }

// //         // Automatically identify the other player as receiver
// //         const receiverId =
// //             Number(chat.user1_id) === senderId
// //                 ? Number(chat.user2_id)
// //                 : Number(chat.user1_id);

// //         const allowedTypes = ["text", "voice", "image", "video", "file", "sticker"];
// //         const msgType = message_type && allowedTypes.includes(message_type)
// //             ? message_type
// //             : req.file
// //             ? "file"
// //             : "text";

// //         // Build base URL if voice/media/file uploaded via Multer
// //         let mediaUrl = null;
// //         let fileName = null;
// //         let fileSize = null;

// //         if (req.file) {
// //             const baseUrl = `${req.protocol}://${req.get("host")}`;
// //             mediaUrl = `${baseUrl}/uploads/chat/${req.file.filename}`;
// //             fileName = req.file.originalname;
// //             fileSize = formatFileSize(req.file.size);
// //         }

// //         if (msgType === "text" && (!content || content.trim() === "")) {
// //             return res.status(400).json({
// //                 message: "Message content cannot be empty"
// //             });
// //         }

// //         if (msgType !== "text" && !mediaUrl && !content) {
// //             return res.status(400).json({
// //                 message: `Media file is required for ${msgType} message`
// //             });
// //         }

// //         const savedMessage = await sendMessage({
// //             chat_id: chat.id,
// //             sender_id: senderId,
// //             receiver_id: receiverId,
// //             message_type: msgType,
// //             content: content ? content.trim() : null,
// //             media_url: mediaUrl,
// //             media_duration: media_duration ? parseInt(media_duration, 10) : null,
// //             file_name: fileName,
// //             file_size: fileSize,
// //             reply_to_message_id: reply_to_message_id ? parseInt(reply_to_message_id, 10) : null
// //         });

// //         // Emit real-time Socket.IO event to chat room & receiver
// //         const io = req.app.get("io");
// //         if (io) {
// //             io.to(`chat_${chat.id}`).emit("new_message", savedMessage);
// //             io.to(`user_${receiverId}`).emit("inbox_updated", {
// //                 chat_id: chat.id,
// //                 chat_uid: chat.chat_uid,
// //                 message: savedMessage
// //             });
// //         }

// //         return res.status(201).json({
// //             message: msgType === "voice" ? "Voice message sent" : "Message sent",
// //             data: savedMessage
// //         });
// //     } catch (err) {
// //         console.error("sendChatMessage error:", err.message);
// //         return res.status(500).json({
// //             message: "Server error",
// //             error: err.message
// //         });
// //     }
// // };


// // // =====================================================
// // // 4. GET CHAT HISTORY BY CHAT ID (PAGINATED)
// // // GET /api/chat/:chatId/messages?limit=50&offset=0
// // // =====================================================
// // const viewChatHistory = async (req, res) => {
// //     try {
// //         const userId = Number(req.user.id);
// //         const chatIdentifier = req.params.chatId;
// //         const limit = parseInt(req.query.limit, 10) || 50;
// //         const offset = parseInt(req.query.offset, 10) || 0;

// //         const chat = await getChatById(chatIdentifier);
// //         if (!chat) {
// //             return res.status(404).json({
// //                 message: "Chat room not found"
// //             });
// //         }

// //         if (Number(chat.user1_id) !== userId && Number(chat.user2_id) !== userId) {
// //             return res.status(403).json({
// //                 message: "Access denied to this chat room"
// //             });
// //         }

// //         const messages = await getChatMessages(chat.id, userId, limit, offset);

// //         return res.status(200).json({
// //             message: "Chat history fetched successfully",
// //             chat_id: chat.id,
// //             chat_uid: chat.chat_uid,
// //             count: messages.length,
// //             messages
// //         });
// //     } catch (err) {
// //         console.error("viewChatHistory error:", err.message);
// //         return res.status(500).json({
// //             message: "Server error",
// //             error: err.message
// //         });
// //     }
// // };


// // // =====================================================
// // // 5. MARK MESSAGES AS READ (BLUE TICKS)
// // // PUT /api/chat/:chatId/read
// // // =====================================================
// // const markChatAsRead = async (req, res) => {
// //     try {
// //         const readerId = Number(req.user.id);
// //         const chatIdentifier = req.params.chatId;

// //         const chat = await getChatById(chatIdentifier);
// //         if (!chat) {
// //             return res.status(404).json({
// //                 message: "Chat room not found"
// //             });
// //         }

// //         if (Number(chat.user1_id) !== readerId && Number(chat.user2_id) !== readerId) {
// //             return res.status(403).json({
// //                 message: "Access denied to this chat room"
// //             });
// //         }

// //         const updatedRows = await markMessagesRead(chat.id, readerId);
// //         const readMessageIds = updatedRows.map((row) => row.id);

// //         const io = req.app.get("io");
// //         if (io && readMessageIds.length > 0) {
// //             io.to(`chat_${chat.id}`).emit("messages_read", {
// //                 chat_id: chat.id,
// //                 reader_id: readerId,
// //                 read_message_ids: readMessageIds
// //             });
// //         }

// //         return res.status(200).json({
// //             message: "Messages marked as read",
// //             chat_id: chat.id,
// //             read_message_ids: readMessageIds
// //         });
// //     } catch (err) {
// //         console.error("markChatAsRead error:", err.message);
// //         return res.status(500).json({
// //             message: "Server error",
// //             error: err.message
// //         });
// //     }
// // };


// // // =====================================================
// // // 6. REACT / UNREACT TO A MESSAGE WITH EMOJI
// // // PUT /api/chat/message/:messageId/react
// // // =====================================================
// // const reactToMessage = async (req, res) => {
// //     try {
// //         const userId = req.user.id;
// //         const messageId = req.params.messageId;
// //         const { emoji } = req.body;

// //         const updatedMessage = await toggleMessageReaction(messageId, userId, emoji || null);

// //         if (!updatedMessage) {
// //             return res.status(404).json({
// //                 message: "Message not found"
// //             });
// //         }

// //         const io = req.app.get("io");
// //         if (io) {
// //             io.to(`chat_${updatedMessage.chat_id}`).emit("message_reacted", {
// //                 message_id: updatedMessage.id,
// //                 reactions: updatedMessage.reactions
// //             });
// //         }

// //         return res.status(200).json({
// //             message: "Reaction updated",
// //             data: updatedMessage
// //         });
// //     } catch (err) {
// //         console.error("reactToMessage error:", err.message);
// //         return res.status(500).json({
// //             message: "Server error",
// //             error: err.message
// //         });
// //     }
// // };


// // // =====================================================
// // // 7. EDIT TEXT MESSAGE (SENDER ONLY)
// // // PUT /api/chat/message/:messageId/edit
// // // =====================================================
// // const editChatMessage = async (req, res) => {
// //     try {
// //         const senderId = req.user.id;
// //         const messageId = req.params.messageId;
// //         const { content } = req.body;

// //         if (!content || content.trim() === "") {
// //             return res.status(400).json({
// //                 message: "Updated message content is required"
// //             });
// //         }

// //         const updatedMessage = await editMessage(messageId, senderId, content.trim());

// //         if (!updatedMessage) {
// //             return res.status(404).json({
// //                 message: "Message not found or you are not allowed to edit it"
// //             });
// //         }

// //         const io = req.app.get("io");
// //         if (io) {
// //             io.to(`chat_${updatedMessage.chat_id}`).emit("message_edited", updatedMessage);
// //         }

// //         return res.status(200).json({
// //             message: "Message edited successfully",
// //             data: updatedMessage
// //         });
// //     } catch (err) {
// //         console.error("editChatMessage error:", err.message);
// //         return res.status(500).json({
// //             message: "Server error",
// //             error: err.message
// //         });
// //     }
// // };


// // // =====================================================
// // // 8. DELETE MESSAGE ("FOR ME" OR "FOR EVERYONE")
// // // DELETE /api/chat/message/:messageId?forEveryone=true
// // // =====================================================
// // const removeChatMessage = async (req, res) => {
// //     try {
// //         const userId = req.user.id;
// //         const messageId = req.params.messageId;
// //         const forEveryone = req.query.forEveryone === "true" || req.body?.forEveryone === true;

// //         const deletedMessage = await deleteMessage(messageId, userId, forEveryone);

// //         if (!deletedMessage) {
// //             return res.status(404).json({
// //                 message: "Message not found or you cannot delete it for everyone"
// //             });
// //         }

// //         const io = req.app.get("io");
// //         if (io && forEveryone) {
// //             io.to(`chat_${deletedMessage.chat_id}`).emit("message_deleted", {
// //                 message_id: deletedMessage.id,
// //                 chat_id: deletedMessage.chat_id
// //             });
// //         }

// //         return res.status(200).json({
// //             message: forEveryone ? "Message deleted for everyone" : "Message deleted for you",
// //             data: deletedMessage
// //         });
// //     } catch (err) {
// //         console.error("removeChatMessage error:", err.message);
// //         return res.status(500).json({
// //             message: "Server error",
// //             error: err.message
// //         });
// //     }
// // };


// // // =====================================================
// // // 9. PIN / UNPIN MESSAGE IN CHAT
// // // PUT /api/chat/message/:messageId/pin
// // // =====================================================
// // const pinChatMessage = async (req, res) => {
// //     try {
// //         const messageId = req.params.messageId;

// //         const updatedMessage = await togglePinMessage(messageId);

// //         if (!updatedMessage) {
// //             return res.status(404).json({
// //                 message: "Message not found"
// //             });
// //         }

// //         const io = req.app.get("io");
// //         if (io) {
// //             io.to(`chat_${updatedMessage.chat_id}`).emit("message_pinned", {
// //                 message_id: updatedMessage.id,
// //                 is_pinned: updatedMessage.is_pinned
// //             });
// //         }

// //         return res.status(200).json({
// //             message: updatedMessage.is_pinned ? "Message pinned" : "Message unpinned",
// //             data: updatedMessage
// //         });
// //     } catch (err) {
// //         console.error("pinChatMessage error:", err.message);
// //         return res.status(500).json({
// //             message: "Server error",
// //             error: err.message
// //         });
// //     }
// // };


// // // =====================================================
// // // 10. SEARCH MESSAGES IN A CHAT
// // // GET /api/chat/:chatId/search?q=tournament
// // // =====================================================
// // const searchMessagesInChat = async (req, res) => {
// //     try {
// //         const userId = Number(req.user.id);
// //         const chatIdentifier = req.params.chatId;
// //         const searchTerm = req.query.q?.trim();

// //         if (!searchTerm) {
// //             return res.status(400).json({
// //                 message: "Search query 'q' is required"
// //             });
// //         }

// //         const chat = await getChatById(chatIdentifier);
// //         if (!chat) {
// //             return res.status(404).json({
// //                 message: "Chat room not found"
// //             });
// //         }

// //         if (Number(chat.user1_id) !== userId && Number(chat.user2_id) !== userId) {
// //             return res.status(403).json({
// //                 message: "Access denied to this chat room"
// //             });
// //         }

// //         const results = await searchChatMessages(chat.id, userId, searchTerm);

// //         return res.status(200).json({
// //             message: "Search results fetched successfully",
// //             count: results.length,
// //             messages: results
// //         });
// //     } catch (err) {
// //         console.error("searchMessagesInChat error:", err.message);
// //         return res.status(500).json({
// //             message: "Server error",
// //             error: err.message
// //         });
// //     }
// // };


// // module.exports = {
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
// // };



// const crypto = require("crypto");
// const {
//     getOrCreateChat,
//     getChatById,
//     getUserChats,
//     sendMessage,
//     getChatMessages,
//     markMessagesRead,
//     toggleMessageReaction,
//     editMessage,
//     deleteMessage,
//     togglePinMessage,
//     searchChatMessages
// } = require("../../module/chat/privateChatModule");

// const generateChatUid = () => {
//     const year = new Date().getFullYear();
//     const randomDigits = crypto.randomInt(100000, 999999);
//     return `CHAT-${randomDigits}-${year}`;
// };

// const formatFileSize = (bytes) => {
//     if (!bytes) return null;
//     if (bytes < 1024 * 1024) {
//         return `${(bytes / 1024).toFixed(1)} KB`;
//     }
//     return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
// };


// // 1. START OR GET 1-ON-1 CHAT ROOM
// const startOrGetChat = async (req, res) => {
//     try {
//         const senderId = req.user.id;
//         const receiverId = req.params.receiverId;

//         if (!receiverId) {
//             return res.status(400).json({ message: "Receiver player ID is required" });
//         }

//         if (Number(senderId) === Number(receiverId)) {
//             return res.status(400).json({ message: "You cannot start a chat with yourself" });
//         }

//         const chatUid = generateChatUid();
//         const chat = await getOrCreateChat(senderId, receiverId, chatUid);

//         return res.status(200).json({
//             message: "Chat room ready",
//             chat
//         });
//     } catch (err) {
//         console.error("startOrGetChat error:", err.message);
//         if (err.code === "23503") {
//             return res.status(404).json({ message: "Player not found" });
//         }
//         return res.status(500).json({ message: "Server error", error: err.message });
//     }
// };


// // 2. GET USER'S INBOX
// const viewInbox = async (req, res) => {
//     try {
//         const userId = req.user.id;
//         const chats = await getUserChats(userId);

//         return res.status(200).json({
//             message: "Inbox fetched successfully",
//             count: chats.length,
//             chats
//         });
//     } catch (err) {
//         console.error("viewInbox error:", err.message);
//         return res.status(500).json({ message: "Server error", error: err.message });
//     }
// };


// // 3. SEND MESSAGE (REST + REAL-TIME SOCKET EMIT)
// const sendChatMessage = async (req, res) => {
//     try {
//         const senderId = Number(req.user.id);
//         const chatIdentifier = req.params.chatId;
//         const {
//             message_type,
//             content,
//             media_duration,
//             reply_to_message_id
//         } = req.body;

//         const chat = await getChatById(chatIdentifier);
//         if (!chat) {
//             return res.status(404).json({ message: "Chat room not found" });
//         }

//         if (Number(chat.user1_id) !== senderId && Number(chat.user2_id) !== senderId) {
//             return res.status(403).json({ message: "Access denied to this chat room" });
//         }

//         const receiverId =
//             Number(chat.user1_id) === senderId
//                 ? Number(chat.user2_id)
//                 : Number(chat.user1_id);

//         const allowedTypes = ["text", "voice", "image", "video", "file", "sticker"];
//         const msgType = message_type && allowedTypes.includes(message_type)
//             ? message_type
//             : req.file
//             ? "file"
//             : "text";

//         let mediaUrl = null;
//         let fileName = null;
//         let fileSize = null;

//         if (req.file) {
//             const baseUrl = `${req.protocol}://${req.get("host")}`;
//             mediaUrl = `${baseUrl}/uploads/chat/${req.file.filename}`;
//             fileName = req.file.originalname;
//             fileSize = formatFileSize(req.file.size);
//         }

//         if (msgType === "text" && (!content || content.trim() === "")) {
//             return res.status(400).json({ message: "Message content cannot be empty" });
//         }

//         if (msgType !== "text" && !mediaUrl && !content) {
//             return res.status(400).json({ message: `Media file is required for ${msgType} message` });
//         }

//         const savedMessage = await sendMessage({
//             chat_id: chat.id,
//             sender_id: senderId,
//             receiver_id: receiverId,
//             message_type: msgType,
//             content: content ? content.trim() : null,
//             media_url: mediaUrl,
//             media_duration: media_duration ? parseInt(media_duration, 10) : null,
//             file_name: fileName,
//             file_size: fileSize,
//             reply_to_message_id: reply_to_message_id ? parseInt(reply_to_message_id, 10) : null
//         });

//         // Emit real-time Socket.IO events
//         const io = req.app.get("io");
//         if (io) {
//             io.to(`chat_${chat.id}`).emit("new_message", savedMessage);
//             io.to(`user_${receiverId}`).emit("inbox_updated", {
//                 chat_id: chat.id,
//                 chat_uid: chat.chat_uid,
//                 message: savedMessage
//             });
//         }

//         return res.status(201).json({
//             message: msgType === "voice" ? "Voice message sent" : "Message sent",
//             data: savedMessage
//         });
//     } catch (err) {
//         console.error("sendChatMessage error:", err.message);
//         return res.status(500).json({ message: "Server error", error: err.message });
//     }
// };


// // 4. GET CHAT HISTORY
// const viewChatHistory = async (req, res) => {
//     try {
//         const userId = Number(req.user.id);
//         const chatIdentifier = req.params.chatId;
//         const limit = parseInt(req.query.limit, 10) || 50;
//         const offset = parseInt(req.query.offset, 10) || 0;

//         const chat = await getChatById(chatIdentifier);
//         if (!chat) {
//             return res.status(404).json({ message: "Chat room not found" });
//         }

//         if (Number(chat.user1_id) !== userId && Number(chat.user2_id) !== userId) {
//             return res.status(403).json({ message: "Access denied to this chat room" });
//         }

//         const messages = await getChatMessages(chat.id, userId, limit, offset);

//         return res.status(200).json({
//             message: "Chat history fetched successfully",
//             chat_id: chat.id,
//             chat_uid: chat.chat_uid,
//             count: messages.length,
//             messages
//         });
//     } catch (err) {
//         console.error("viewChatHistory error:", err.message);
//         return res.status(500).json({ message: "Server error", error: err.message });
//     }
// };


// // 5. MARK MESSAGES AS READ
// const markChatAsRead = async (req, res) => {
//     try {
//         const readerId = Number(req.user.id);
//         const chatIdentifier = req.params.chatId;

//         const chat = await getChatById(chatIdentifier);
//         if (!chat) {
//             return res.status(404).json({ message: "Chat room not found" });
//         }

//         if (Number(chat.user1_id) !== readerId && Number(chat.user2_id) !== readerId) {
//             return res.status(403).json({ message: "Access denied to this chat room" });
//         }

//         const updatedRows = await markMessagesRead(chat.id, readerId);
//         const readMessageIds = updatedRows.map((row) => row.id);

//         const io = req.app.get("io");
//         if (io && readMessageIds.length > 0) {
//             io.to(`chat_${chat.id}`).emit("messages_read", {
//                 chat_id: chat.id,
//                 reader_id: readerId,
//                 read_message_ids: readMessageIds
//             });
//         }

//         return res.status(200).json({
//             message: "Messages marked as read",
//             chat_id: chat.id,
//             read_message_ids: readMessageIds
//         });
//     } catch (err) {
//         console.error("markChatAsRead error:", err.message);
//         return res.status(500).json({ message: "Server error", error: err.message });
//     }
// };


// // 6. REACT TO MESSAGE
// const reactToMessage = async (req, res) => {
//     try {
//         const userId = req.user.id;
//         const messageId = req.params.messageId;
//         const { emoji } = req.body;

//         const updatedMessage = await toggleMessageReaction(messageId, userId, emoji || null);
//         if (!updatedMessage) {
//             return res.status(404).json({ message: "Message not found" });
//         }

//         const io = req.app.get("io");
//         if (io) {
//             io.to(`chat_${updatedMessage.chat_id}`).emit("message_reacted", {
//                 message_id: updatedMessage.id,
//                 reactions: updatedMessage.reactions
//             });
//         }

//         return res.status(200).json({ message: "Reaction updated", data: updatedMessage });
//     } catch (err) {
//         console.error("reactToMessage error:", err.message);
//         return res.status(500).json({ message: "Server error", error: err.message });
//     }
// };


// // 7. EDIT MESSAGE
// const editChatMessage = async (req, res) => {
//     try {
//         const senderId = req.user.id;
//         const messageId = req.params.messageId;
//         const { content } = req.body;

//         if (!content || content.trim() === "") {
//             return res.status(400).json({ message: "Updated message content is required" });
//         }

//         const updatedMessage = await editMessage(messageId, senderId, content.trim());
//         if (!updatedMessage) {
//             return res.status(404).json({ message: "Message not found or you are not allowed to edit it" });
//         }

//         const io = req.app.get("io");
//         if (io) {
//             io.to(`chat_${updatedMessage.chat_id}`).emit("message_edited", updatedMessage);
//         }

//         return res.status(200).json({ message: "Message edited successfully", data: updatedMessage });
//     } catch (err) {
//         console.error("editChatMessage error:", err.message);
//         return res.status(500).json({ message: "Server error", error: err.message });
//     }
// };


// // 8. DELETE MESSAGE
// const removeChatMessage = async (req, res) => {
//     try {
//         const userId = req.user.id;
//         const messageId = req.params.messageId;
//         const forEveryone = req.query.forEveryone === "true" || req.body?.forEveryone === true;

//         const deletedMessage = await deleteMessage(messageId, userId, forEveryone);
//         if (!deletedMessage) {
//             return res.status(404).json({ message: "Message not found or you cannot delete it for everyone" });
//         }

//         const io = req.app.get("io");
//         if (io && forEveryone) {
//             io.to(`chat_${deletedMessage.chat_id}`).emit("message_deleted", {
//                 message_id: deletedMessage.id,
//                 chat_id: deletedMessage.chat_id
//             });
//         }

//         return res.status(200).json({
//             message: forEveryone ? "Message deleted for everyone" : "Message deleted for you",
//             data: deletedMessage
//         });
//     } catch (err) {
//         console.error("removeChatMessage error:", err.message);
//         return res.status(500).json({ message: "Server error", error: err.message });
//     }
// };


// // 9. PIN / UNPIN MESSAGE
// const pinChatMessage = async (req, res) => {
//     try {
//         const messageId = req.params.messageId;
//         const updatedMessage = await togglePinMessage(messageId);
//         if (!updatedMessage) {
//             return res.status(404).json({ message: "Message not found" });
//         }

//         const io = req.app.get("io");
//         if (io) {
//             io.to(`chat_${updatedMessage.chat_id}`).emit("message_pinned", {
//                 message_id: updatedMessage.id,
//                 is_pinned: updatedMessage.is_pinned
//             });
//         }

//         return res.status(200).json({
//             message: updatedMessage.is_pinned ? "Message pinned" : "Message unpinned",
//             data: updatedMessage
//         });
//     } catch (err) {
//         console.error("pinChatMessage error:", err.message);
//         return res.status(500).json({ message: "Server error", error: err.message });
//     }
// };


// // 10. SEARCH MESSAGES
// const searchMessagesInChat = async (req, res) => {
//     try {
//         const userId = Number(req.user.id);
//         const chatIdentifier = req.params.chatId;
//         const searchTerm = req.query.q?.trim();

//         if (!searchTerm) {
//             return res.status(400).json({ message: "Search query 'q' is required" });
//         }

//         const chat = await getChatById(chatIdentifier);
//         if (!chat) {
//             return res.status(404).json({ message: "Chat room not found" });
//         }

//         if (Number(chat.user1_id) !== userId && Number(chat.user2_id) !== userId) {
//             return res.status(403).json({ message: "Access denied to this chat room" });
//         }

//         const results = await searchChatMessages(chat.id, userId, searchTerm);

//         return res.status(200).json({
//             message: "Search results fetched successfully",
//             count: results.length,
//             messages: results
//         });
//     } catch (err) {
//         console.error("searchMessagesInChat error:", err.message);
//         return res.status(500).json({ message: "Server error", error: err.message });
//     }
// };


// module.exports = {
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
// };


const crypto = require("crypto");
const {
    getOrCreateChat,
    getChatById,
    getUserChats,
    sendMessage,
    getChatMessages,
    markVoiceNotePlayed,
    markMessagesRead,
    toggleMessageReaction,
    editMessage,
    deleteMessage,
    togglePinMessage,
    searchChatMessages,
    getUserOnlineStatus
} = require("../../module/chat/privateChatModule");

const generateChatUid = () => {
    const year = new Date().getFullYear();
    const randomDigits = crypto.randomInt(100000, 999999);
    return `CHAT-${randomDigits}-${year}`;
};

const formatFileSize = (bytes) => {
    if (!bytes) return null;
    if (bytes < 1024 * 1024) {
        return `${(bytes / 1024).toFixed(1)} KB`;
    }
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};


// 1. START OR GET 1-ON-1 CHAT ROOM
const startOrGetChat = async (req, res) => {
    try {
        const senderId = req.user.id;
        const receiverId = req.params.receiverId;

        if (!receiverId) {
            return res.status(400).json({ message: "Receiver player ID is required" });
        }

        if (Number(senderId) === Number(receiverId)) {
            return res.status(400).json({ message: "You cannot start a chat with yourself" });
        }

        const chatUid = generateChatUid();
        const chat = await getOrCreateChat(senderId, receiverId, chatUid);
        const receiverStatus = await getUserOnlineStatus(receiverId);

        return res.status(200).json({
            message: "Chat room ready",
            chat,
            receiver_status: receiverStatus
        });
    } catch (err) {
        console.error("startOrGetChat error:", err.message);
        if (err.code === "23503") {
            return res.status(404).json({ message: "Player not found" });
        }
        return res.status(500).json({ message: "Server error", error: err.message });
    }
};


// 2. GET USER'S INBOX
const viewInbox = async (req, res) => {
    try {
        const userId = req.user.id;
        const chats = await getUserChats(userId);

        return res.status(200).json({
            message: "Inbox fetched successfully",
            count: chats.length,
            chats
        });
    } catch (err) {
        console.error("viewInbox error:", err.message);
        return res.status(500).json({ message: "Server error", error: err.message });
    }
};


// 3. GET USER ONLINE STATUS & LAST SEEN
const fetchUserOnlineStatus = async (req, res) => {
    try {
        const targetUserId = req.params.userId;
        const status = await getUserOnlineStatus(targetUserId);

        if (!status) {
            return res.status(404).json({ message: "User not found" });
        }

        return res.status(200).json({
            message: "User status fetched successfully",
            data: status
        });
    } catch (err) {
        console.error("fetchUserOnlineStatus error:", err.message);
        return res.status(500).json({ message: "Server error", error: err.message });
    }
};


// // 4. SEND MESSAGE (TEXT, VOICE NOTE, IMAGE, VIDEO, FILE)
// const sendChatMessage = async (req, res) => {
//     try {
//         const senderId = Number(req.user.id);
//         const chatIdentifier = req.params.chatId;
//         const {
//             message_type,
//             content,
//             media_duration,
//             waveform,
//             reply_to_message_id
//         } = req.body;

//         const chat = await getChatById(chatIdentifier);
//         if (!chat) {
//             return res.status(404).json({ message: "Chat room not found" });
//         }

//         if (Number(chat.user1_id) !== senderId && Number(chat.user2_id) !== senderId) {
//             return res.status(403).json({ message: "Access denied to this chat room" });
//         }

//         const receiverId =
//             Number(chat.user1_id) === senderId
//                 ? Number(chat.user2_id)
//                 : Number(chat.user1_id);

//         const allowedTypes = ["text", "voice", "image", "video", "file", "sticker"];
//         const msgType = message_type && allowedTypes.includes(message_type)
//             ? message_type
//             : req.file
//             ? req.file.mimetype.startsWith("audio/")
//                 ? "voice"
//                 : "file"
//             : "text";

//         let mediaUrl = null;
//         let fileName = null;
//         let fileSize = null;

//         if (req.file) {
//             const baseUrl = `${req.protocol}://${req.get("host")}`;
//             mediaUrl = `${baseUrl}/uploads/chat/${req.file.filename}`;
//             fileName = req.file.originalname;
//             fileSize = formatFileSize(req.file.size);
//         }

//         if (msgType === "text" && (!content || content.trim() === "")) {
//             return res.status(400).json({ message: "Message content cannot be empty" });
//         }

//         if (msgType !== "text" && !mediaUrl && !content) {
//             return res.status(400).json({ message: `Audio/Media file is required for ${msgType} message` });
//         }

//         let parsedWaveform = [];
//         if (waveform) {
//             try {
//                 parsedWaveform = typeof waveform === "string" ? JSON.parse(waveform) : waveform;
//             } catch (_) {
//                 parsedWaveform = [];
//             }
//         }

//         const savedMessage = await sendMessage({
//             chat_id: chat.id,
//             sender_id: senderId,
//             receiver_id: receiverId,
//             message_type: msgType,
//             content: content ? content.trim() : null,
//             media_url: mediaUrl,
//             media_duration: media_duration ? parseInt(media_duration, 10) : null,
//             waveform: parsedWaveform,
//             file_name: fileName,
//             file_size: fileSize,
//             reply_to_message_id: reply_to_message_id ? parseInt(reply_to_message_id, 10) : null
//         });

//         const io = req.app.get("io");
//         if (io) {
//             io.to(`chat_${chat.id}`).emit("new_message", savedMessage);
//             io.to(`user_${receiverId}`).emit("inbox_updated", {
//                 chat_id: chat.id,
//                 chat_uid: chat.chat_uid,
//                 message: savedMessage
//             });
//         }

//         return res.status(201).json({
//             message: msgType === "voice" ? "Voice note sent" : "Message sent",
//             data: savedMessage
//         });
//     } catch (err) {
//         console.error("sendChatMessage error:", err.message);
//         return res.status(500).json({ message: "Server error", error: err.message });
//     }
// };

// 4. SEND MESSAGE (TEXT, VOICE NOTE, IMAGE, VIDEO, FILE)
const sendChatMessage = async (req, res) => {
    try {
        const senderId = Number(req.user.id);
        const chatIdentifier = req.params.chatId;
        const {
            message_type,
            content,
            media_duration,
            waveform,
            reply_to_message_id
        } = req.body;

        const chat = await getChatById(chatIdentifier);
        if (!chat) {
            return res.status(404).json({ message: "Chat room not found" });
        }

        if (Number(chat.user1_id) !== senderId && Number(chat.user2_id) !== senderId) {
            return res.status(403).json({ message: "Access denied to this chat room" });
        }

        const receiverId =
            Number(chat.user1_id) === senderId
                ? Number(chat.user2_id)
                : Number(chat.user1_id);

        // Extract uploaded file whether sent under 'media' or 'voice' field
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

        if (msgType !== "text" && !mediaUrl && !content) {
            return res.status(400).json({ message: `Audio/Media file is required for ${msgType} message` });
        }

        let parsedWaveform = [];
        if (waveform) {
            try {
                parsedWaveform = typeof waveform === "string" ? JSON.parse(waveform) : waveform;
            } catch (_) {
                parsedWaveform = [];
            }
        }

        const savedMessage = await sendMessage({
            chat_id: chat.id,
            sender_id: senderId,
            receiver_id: receiverId,
            message_type: msgType,
            content: content ? content.trim() : null,
            media_url: mediaUrl,
            media_duration: media_duration ? parseInt(media_duration, 10) : null,
            waveform: parsedWaveform,
            file_name: fileName,
            file_size: fileSize,
            reply_to_message_id: reply_to_message_id ? parseInt(reply_to_message_id, 10) : null
        });

        const io = req.app.get("io");
        if (io) {
            io.to(`chat_${chat.id}`).emit("new_message", savedMessage);
            io.to(`user_${receiverId}`).emit("inbox_updated", {
                chat_id: chat.id,
                chat_uid: chat.chat_uid,
                message: savedMessage
            });
        }

        return res.status(201).json({
            message: msgType === "voice" ? "Voice note sent" : "Message sent",
            data: savedMessage
        });
    } catch (err) {
        console.error("sendChatMessage error:", err.message);
        return res.status(500).json({ message: "Server error", error: err.message });
    }
};


// 5. DEDICATED SEND VOICE NOTE ENDPOINT
const sendVoiceNote = async (req, res) => {
    const uploadedFile = req.file || req.files?.voice?.[0] || null;
    if (!uploadedFile) {
        return res.status(400).json({ message: "Voice audio file ('voice') is required" });
    }
    req.body.message_type = "voice";
    return sendChatMessage(req, res);
};



// // 5. DEDICATED SEND VOICE NOTE ENDPOINT
// const sendVoiceNote = async (req, res) => {
//     if (!req.file) {
//         return res.status(400).json({ message: "Voice audio file ('voice') is required" });
//     }
//     req.body.message_type = "voice";
//     return sendChatMessage(req, res);
// };


// 6. MARK VOICE NOTE AS PLAYED
const voiceNotePlayed = async (req, res) => {
    try {
        const listenerId = req.user.id;
        const messageId = req.params.messageId;

        const updatedMessage = await markVoiceNotePlayed(messageId, listenerId);
        if (!updatedMessage) {
            return res.status(404).json({ message: "Voice note not found or already marked" });
        }

        const io = req.app.get("io");
        if (io) {
            io.to(`chat_${updatedMessage.chat_id}`).emit("voice_played", {
                message_id: updatedMessage.id,
                chat_id: updatedMessage.chat_id,
                is_voice_played: true
            });
        }

        return res.status(200).json({
            message: "Voice note marked as played",
            data: updatedMessage
        });
    } catch (err) {
        console.error("voiceNotePlayed error:", err.message);
        return res.status(500).json({ message: "Server error", error: err.message });
    }
};


// 7. GET CHAT HISTORY
const viewChatHistory = async (req, res) => {
    try {
        const userId = Number(req.user.id);
        const chatIdentifier = req.params.chatId;
        const limit = parseInt(req.query.limit, 10) || 50;
        const offset = parseInt(req.query.offset, 10) || 0;

        const chat = await getChatById(chatIdentifier);
        if (!chat) {
            return res.status(404).json({ message: "Chat room not found" });
        }

        if (Number(chat.user1_id) !== userId && Number(chat.user2_id) !== userId) {
            return res.status(403).json({ message: "Access denied to this chat room" });
        }

        const messages = await getChatMessages(chat.id, userId, limit, offset);

        return res.status(200).json({
            message: "Chat history fetched successfully",
            chat_id: chat.id,
            chat_uid: chat.chat_uid,
            count: messages.length,
            messages
        });
    } catch (err) {
        console.error("viewChatHistory error:", err.message);
        return res.status(500).json({ message: "Server error", error: err.message });
    }
};


// 8. MARK MESSAGES AS READ
const markChatAsRead = async (req, res) => {
    try {
        const readerId = Number(req.user.id);
        const chatIdentifier = req.params.chatId;

        const chat = await getChatById(chatIdentifier);
        if (!chat) {
            return res.status(404).json({ message: "Chat room not found" });
        }

        if (Number(chat.user1_id) !== readerId && Number(chat.user2_id) !== readerId) {
            return res.status(403).json({ message: "Access denied to this chat room" });
        }

        const updatedRows = await markMessagesRead(chat.id, readerId);
        const readMessageIds = updatedRows.map((row) => row.id);

        const io = req.app.get("io");
        if (io && readMessageIds.length > 0) {
            io.to(`chat_${chat.id}`).emit("messages_read", {
                chat_id: chat.id,
                reader_id: readerId,
                read_message_ids: readMessageIds
            });
        }

        return res.status(200).json({
            message: "Messages marked as read",
            chat_id: chat.id,
            read_message_ids: readMessageIds
        });
    } catch (err) {
        console.error("markChatAsRead error:", err.message);
        return res.status(500).json({ message: "Server error", error: err.message });
    }
};


// 9. REACT TO MESSAGE
const reactToMessage = async (req, res) => {
    try {
        const userId = req.user.id;
        const messageId = req.params.messageId;
        const { emoji } = req.body;

        const updatedMessage = await toggleMessageReaction(messageId, userId, emoji || null);
        if (!updatedMessage) {
            return res.status(404).json({ message: "Message not found" });
        }

        const io = req.app.get("io");
        if (io) {
            io.to(`chat_${updatedMessage.chat_id}`).emit("message_reacted", {
                message_id: updatedMessage.id,
                reactions: updatedMessage.reactions
            });
        }

        return res.status(200).json({ message: "Reaction updated", data: updatedMessage });
    } catch (err) {
        console.error("reactToMessage error:", err.message);
        return res.status(500).json({ message: "Server error", error: err.message });
    }
};


// 10. EDIT TEXT MESSAGE
const editChatMessage = async (req, res) => {
    try {
        const senderId = req.user.id;
        const messageId = req.params.messageId;
        const { content } = req.body;

        if (!content || content.trim() === "") {
            return res.status(400).json({ message: "Updated message content is required" });
        }

        const updatedMessage = await editMessage(messageId, senderId, content.trim());
        if (!updatedMessage) {
            return res.status(404).json({ message: "Message not found or you are not allowed to edit it" });
        }

        const io = req.app.get("io");
        if (io) {
            io.to(`chat_${updatedMessage.chat_id}`).emit("message_edited", updatedMessage);
        }

        return res.status(200).json({ message: "Message edited successfully", data: updatedMessage });
    } catch (err) {
        console.error("editChatMessage error:", err.message);
        return res.status(500).json({ message: "Server error", error: err.message });
    }
};


// 11. DELETE MESSAGE
const removeChatMessage = async (req, res) => {
    try {
        const userId = req.user.id;
        const messageId = req.params.messageId;
        const forEveryone = req.query.forEveryone === "true" || req.body?.forEveryone === true;

        const deletedMessage = await deleteMessage(messageId, userId, forEveryone);
        if (!deletedMessage) {
            return res.status(404).json({ message: "Message not found or you cannot delete it for everyone" });
        }

        const io = req.app.get("io");
        if (io && forEveryone) {
            io.to(`chat_${deletedMessage.chat_id}`).emit("message_deleted", {
                message_id: deletedMessage.id,
                chat_id: deletedMessage.chat_id
            });
        }

        return res.status(200).json({
            message: forEveryone ? "Message deleted for everyone" : "Message deleted for you",
            data: deletedMessage
        });
    } catch (err) {
        console.error("removeChatMessage error:", err.message);
        return res.status(500).json({ message: "Server error", error: err.message });
    }
};


// 12. PIN / UNPIN MESSAGE
const pinChatMessage = async (req, res) => {
    try {
        const messageId = req.params.messageId;
        const updatedMessage = await togglePinMessage(messageId);
        if (!updatedMessage) {
            return res.status(404).json({ message: "Message not found" });
        }

        const io = req.app.get("io");
        if (io) {
            io.to(`chat_${updatedMessage.chat_id}`).emit("message_pinned", {
                message_id: updatedMessage.id,
                is_pinned: updatedMessage.is_pinned
            });
        }

        return res.status(200).json({
            message: updatedMessage.is_pinned ? "Message pinned" : "Message unpinned",
            data: updatedMessage
        });
    } catch (err) {
        console.error("pinChatMessage error:", err.message);
        return res.status(500).json({ message: "Server error", error: err.message });
    }
};


// 13. SEARCH MESSAGES
const searchMessagesInChat = async (req, res) => {
    try {
        const userId = Number(req.user.id);
        const chatIdentifier = req.params.chatId;
        const searchTerm = req.query.q?.trim();

        if (!searchTerm) {
            return res.status(400).json({ message: "Search query 'q' is required" });
        }

        const chat = await getChatById(chatIdentifier);
        if (!chat) {
            return res.status(404).json({ message: "Chat room not found" });
        }

        if (Number(chat.user1_id) !== userId && Number(chat.user2_id) !== userId) {
            return res.status(403).json({ message: "Access denied to this chat room" });
        }

        const results = await searchChatMessages(chat.id, userId, searchTerm);

        return res.status(200).json({
            message: "Search results fetched successfully",
            count: results.length,
            messages: results
        });
    } catch (err) {
        console.error("searchMessagesInChat error:", err.message);
        return res.status(500).json({ message: "Server error", error: err.message });
    }
};


module.exports = {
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
};