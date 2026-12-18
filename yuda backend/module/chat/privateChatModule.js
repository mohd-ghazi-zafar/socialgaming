// // // module/chatModule.js
// // const pool = require("../../config/connection");

// // // =====================================================
// // // CREATE CHATS & CHAT MESSAGES TABLES
// // // =====================================================
// // (async () => {
// //     try {
// //         // 1. 1-on-1 Chat Room Table
// //         await pool.query(`
// //             CREATE TABLE IF NOT EXISTS chats (
// //                 id SERIAL PRIMARY KEY,
// //                 chat_uid VARCHAR(50) UNIQUE NOT NULL,        -- e.g., CHAT-482910-2026
// //                 user1_id INT NOT NULL,
// //                 user2_id INT NOT NULL,

// //                 last_message TEXT,
// //                 last_message_type VARCHAR(30) DEFAULT 'text',
// //                 last_message_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

// //                 user1_unread INT DEFAULT 0,
// //                 user2_unread INT DEFAULT 0,

// //                 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
// //                 updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

// //                 FOREIGN KEY (user1_id) REFERENCES users(id) ON DELETE CASCADE,
// //                 FOREIGN KEY (user2_id) REFERENCES users(id) ON DELETE CASCADE,

// //                 UNIQUE (user1_id, user2_id),
// //                 CHECK (user1_id < user2_id)                  -- Prevents self-chat & duplicate rooms
// //             );
// //         `);

// //         // 2. Chat Messages Table (WhatsApp-style features)
// //         await pool.query(`
// //             CREATE TABLE IF NOT EXISTS chat_messages (
// //                 id SERIAL PRIMARY KEY,
// //                 chat_id INT NOT NULL,
// //                 sender_id INT NOT NULL,
// //                 receiver_id INT NOT NULL,

// //                 message_type VARCHAR(30) NOT NULL DEFAULT 'text'
// //                     CHECK (message_type IN ('text', 'voice', 'image', 'video', 'file', 'sticker')),

// //                 content TEXT,                                -- Text + Emojis
// //                 media_url TEXT,                              -- Base URL for voice note / image / video / file
// //                 media_duration INT,                          -- Duration in seconds (for voice/video)
// //                 file_name VARCHAR(255),
// //                 file_size VARCHAR(50),

// //                 reply_to_message_id INT,                     -- Reply / Quote another message
// //                 reactions JSONB DEFAULT '{}'::jsonb,         -- { "userId": "❤️" }

// //                 status VARCHAR(20) DEFAULT 'sent'
// //                     CHECK (status IN ('sent', 'delivered', 'read')),
// //                 read_at TIMESTAMP,

// //                 is_edited BOOLEAN DEFAULT FALSE,
// //                 is_pinned BOOLEAN DEFAULT FALSE,
// //                 is_deleted_for_everyone BOOLEAN DEFAULT FALSE,
// //                 deleted_for_users JSONB DEFAULT '[]'::jsonb, -- [userId1, userId2] for "Delete for me"
// //                 starred_by JSONB DEFAULT '[]'::jsonb,        -- [userId1] for starred messages

// //                 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
// //                 updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

// //                 FOREIGN KEY (chat_id) REFERENCES chats(id) ON DELETE CASCADE,
// //                 FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE,
// //                 FOREIGN KEY (receiver_id) REFERENCES users(id) ON DELETE CASCADE,
// //                 FOREIGN KEY (reply_to_message_id) REFERENCES chat_messages(id) ON DELETE SET NULL
// //             );
// //         `);

// //         // Indexes for fast history & inbox queries
// //         await pool.query(`
// //             CREATE INDEX IF NOT EXISTS idx_chat_messages_chat_id ON chat_messages(chat_id, created_at DESC);
// //             CREATE INDEX IF NOT EXISTS idx_chats_user1 ON chats(user1_id);
// //             CREATE INDEX IF NOT EXISTS idx_chats_user2 ON chats(user2_id);
// //         `);

// //         console.log("Chats and chat_messages tables ready");
// //     } catch (err) {
// //         console.error("Error creating chat tables:", err.message);
// //     }
// // })();


// // // =====================================================
// // // 1. GET OR CREATE 1-ON-1 CHAT ROOM BETWEEN TWO PLAYERS
// // // =====================================================
// // const getOrCreateChat = async (playerAId, playerBId, chatUid) => {
// //     try {
// //         const u1 = Math.min(Number(playerAId), Number(playerBId));
// //         const u2 = Math.max(Number(playerAId), Number(playerBId));

// //         // Check if chat already exists
// //         const existing = await pool.query(
// //             `
// //             SELECT * FROM chats
// //             WHERE user1_id = $1 AND user2_id = $2
// //             LIMIT 1
// //             `,
// //             [u1, u2]
// //         );

// //         if (existing.rows[0]) {
// //             return existing.rows[0];
// //         }

// //         // Create new chat room
// //         const created = await pool.query(
// //             `
// //             INSERT INTO chats (chat_uid, user1_id, user2_id)
// //             VALUES ($1, $2, $3)
// //             ON CONFLICT (user1_id, user2_id) DO UPDATE SET updated_at = CURRENT_TIMESTAMP
// //             RETURNING *
// //             `,
// //             [chatUid, u1, u2]
// //         );

// //         return created.rows[0];
// //     } catch (err) {
// //         throw err;
// //     }
// // };


// // // =====================================================
// // // 2. GET CHAT BY ID OR CHAT_UID
// // // =====================================================
// // const getChatById = async (identifier) => {
// //     try {
// //         const isNumeric = /^\d+$/.test(String(identifier));
// //         const column = isNumeric ? "id" : "chat_uid";

// //         const result = await pool.query(
// //             `
// //             SELECT * FROM chats
// //             WHERE ${column} = $1
// //             LIMIT 1
// //             `,
// //             [identifier]
// //         );

// //         return result.rows[0] || null;
// //     } catch (err) {
// //         throw err;
// //     }
// // };


// // // =====================================================
// // // 3. GET USER'S INBOX / ALL CONVERSATIONS
// // // =====================================================
// // const getUserChats = async (userId) => {
// //     try {
// //         const uid = Number(userId);
// //         const result = await pool.query(
// //             `
// //             SELECT
// //                 c.id AS chat_id,
// //                 c.chat_uid,
// //                 c.last_message,
// //                 c.last_message_type,
// //                 c.last_message_at,
// //                 CASE
// //                     WHEN c.user1_id = $1 THEN c.user1_unread
// //                     ELSE c.user2_unread
// //                 END AS unread_count,
// //                 other_user.id AS player_id,
// //                 other_user.user_uid AS player_uid,
// //                 other_user.name AS player_name,
// //                 other_user.profile_image AS player_image
// //             FROM chats c
// //             JOIN users other_user
// //                 ON other_user.id = CASE WHEN c.user1_id = $1 THEN c.user2_id ELSE c.user1_id END
// //             WHERE c.user1_id = $1 OR c.user2_id = $1
// //             ORDER BY c.last_message_at DESC
// //             `,
// //             [uid]
// //         );

// //         return result.rows;
// //     } catch (err) {
// //         throw err;
// //     }
// // };


// // // =====================================================
// // // 4. SEND MESSAGE (TEXT, EMOJI, VOICE, IMAGE, VIDEO, FILE)
// // // =====================================================
// // const sendMessage = async (msgData) => {
// //     try {
// //         const {
// //             chat_id,
// //             sender_id,
// //             receiver_id,
// //             message_type = "text",
// //             content = null,
// //             media_url = null,
// //             media_duration = null,
// //             file_name = null,
// //             file_size = null,
// //             reply_to_message_id = null
// //         } = msgData;

// //         const insertResult = await pool.query(
// //             `
// //             INSERT INTO chat_messages (
// //                 chat_id,
// //                 sender_id,
// //                 receiver_id,
// //                 message_type,
// //                 content,
// //                 media_url,
// //                 media_duration,
// //                 file_name,
// //                 file_size,
// //                 reply_to_message_id
// //             )
// //             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
// //             RETURNING *
// //             `,
// //             [
// //                 chat_id,
// //                 sender_id,
// //                 receiver_id,
// //                 message_type,
// //                 content,
// //                 media_url,
// //                 media_duration,
// //                 file_name,
// //                 file_size,
// //                 reply_to_message_id
// //             ]
// //         );

// //         const message = insertResult.rows[0];

// //         // Preview text for inbox list
// //         const previewText =
// //             message_type === "text"
// //                 ? content
// //                 : message_type === "voice"
// //                 ? "🎤 Voice message"
// //                 : message_type === "image"
// //                 ? "📷 Photo"
// //                 : message_type === "video"
// //                 ? "🎥 Video"
// //                 : message_type === "sticker"
// //                 ? "💟 Sticker"
// //                 : `📎 ${file_name || "File"}`;

// //         // Update chat room last_message & increment receiver's unread count
// //         await pool.query(
// //             `
// //             UPDATE chats
// //             SET
// //                 last_message = $1,
// //                 last_message_type = $2,
// //                 last_message_at = CURRENT_TIMESTAMP,
// //                 user1_unread = CASE WHEN user1_id = $3 THEN user1_unread + 1 ELSE user1_unread END,
// //                 user2_unread = CASE WHEN user2_id = $3 THEN user2_unread + 1 ELSE user2_unread END,
// //                 updated_at = CURRENT_TIMESTAMP
// //             WHERE id = $4
// //             `,
// //             [previewText, message_type, receiver_id, chat_id]
// //         );

// //         return message;
// //     } catch (err) {
// //         throw err;
// //     }
// // };


// // // =====================================================
// // // 5. GET CHAT HISTORY BY CHAT_ID (PAGINATED + REPLY DETAILS)
// // // =====================================================
// // const getChatMessages = async (chatId, currentUserId, limit = 50, offset = 0) => {
// //     try {
// //         const result = await pool.query(
// //             `
// //             SELECT
// //                 m.*,
// //                 sender.name AS sender_name,
// //                 sender.user_uid AS sender_uid,
// //                 sender.profile_image AS sender_image,
// //                 reply.content AS reply_content,
// //                 reply.message_type AS reply_message_type,
// //                 reply.sender_id AS reply_sender_id
// //             FROM chat_messages m
// //             JOIN users sender ON sender.id = m.sender_id
// //             LEFT JOIN chat_messages reply ON reply.id = m.reply_to_message_id
// //             WHERE m.chat_id = $1
// //               AND NOT (m.deleted_for_users @> to_jsonb($2::int))
// //             ORDER BY m.created_at DESC
// //             LIMIT $3 OFFSET $4
// //             `,
// //             [chatId, Number(currentUserId), limit, offset]
// //         );

// //         // Return in chronological order (oldest -> newest) for chat UI
// //         return result.rows.reverse();
// //     } catch (err) {
// //         throw err;
// //     }
// // };


// // // =====================================================
// // // 6. MARK MESSAGES AS DELIVERED OR READ
// // // =====================================================
// // const markMessagesRead = async (chatId, readerId) => {
// //     try {
// //         const uid = Number(readerId);

// //         const updated = await pool.query(
// //             `
// //             UPDATE chat_messages
// //             SET
// //                 status = 'read',
// //                 read_at = CURRENT_TIMESTAMP,
// //                 updated_at = CURRENT_TIMESTAMP
// //             WHERE chat_id = $1
// //               AND receiver_id = $2
// //               AND status != 'read'
// //             RETURNING id, sender_id
// //             `,
// //             [chatId, uid]
// //         );

// //         // Reset unread counter for reader in chats table
// //         await pool.query(
// //             `
// //             UPDATE chats
// //             SET
// //                 user1_unread = CASE WHEN user1_id = $1 THEN 0 ELSE user1_unread END,
// //                 user2_unread = CASE WHEN user2_id = $1 THEN 0 ELSE user2_unread END
// //             WHERE id = $2
// //             `,
// //             [uid, chatId]
// //         );

// //         return updated.rows;
// //     } catch (err) {
// //         throw err;
// //     }
// // };


// // // =====================================================
// // // 7. REACT / UNREACT TO A MESSAGE WITH EMOJI
// // // =====================================================
// // const toggleMessageReaction = async (messageId, userId, emoji) => {
// //     try {
// //         const existing = await pool.query(
// //             `SELECT reactions FROM chat_messages WHERE id = $1`,
// //             [messageId]
// //         );

// //         if (!existing.rows[0]) return null;

// //         const reactions = existing.rows[0].reactions || {};
// //         const key = String(userId);

// //         // If same emoji clicked again, remove reaction; otherwise set/update emoji
// //         if (!emoji || reactions[key] === emoji) {
// //             delete reactions[key];
// //         } else {
// //             reactions[key] = emoji;
// //         }

// //         const result = await pool.query(
// //             `
// //             UPDATE chat_messages
// //             SET reactions = $1::jsonb, updated_at = CURRENT_TIMESTAMP
// //             WHERE id = $2
// //             RETURNING *
// //             `,
// //             [JSON.stringify(reactions), messageId]
// //         );

// //         return result.rows[0];
// //     } catch (err) {
// //         throw err;
// //     }
// // };


// // // =====================================================
// // // 8. EDIT TEXT MESSAGE (SENDER ONLY)
// // // =====================================================
// // const editMessage = async (messageId, senderId, newContent) => {
// //     try {
// //         const result = await pool.query(
// //             `
// //             UPDATE chat_messages
// //             SET
// //                 content = $1,
// //                 is_edited = TRUE,
// //                 updated_at = CURRENT_TIMESTAMP
// //             WHERE id = $2
// //               AND sender_id = $3
// //               AND message_type = 'text'
// //               AND is_deleted_for_everyone = FALSE
// //             RETURNING *
// //             `,
// //             [newContent, messageId, senderId]
// //         );

// //         return result.rows[0] || null;
// //     } catch (err) {
// //         throw err;
// //     }
// // };


// // // =====================================================
// // // 9. DELETE MESSAGE ("FOR ME" OR "FOR EVERYONE")
// // // =====================================================
// // const deleteMessage = async (messageId, userId, deleteForEveryone = false) => {
// //     try {
// //         if (deleteForEveryone) {
// //             const result = await pool.query(
// //                 `
// //                 UPDATE chat_messages
// //                 SET
// //                     content = 'This message was deleted',
// //                     media_url = NULL,
// //                     is_deleted_for_everyone = TRUE,
// //                     updated_at = CURRENT_TIMESTAMP
// //                 WHERE id = $1 AND sender_id = $2
// //                 RETURNING *
// //                 `,
// //                 [messageId, userId]
// //             );
// //             return result.rows[0] || null;
// //         }

// //         // Delete only for requesting user
// //         const result = await pool.query(
// //             `
// //             UPDATE chat_messages
// //             SET
// //                 deleted_for_users = CASE
// //                     WHEN NOT (deleted_for_users @> to_jsonb($2::int))
// //                     THEN deleted_for_users || to_jsonb($2::int)
// //                     ELSE deleted_for_users
// //                 END,
// //                 updated_at = CURRENT_TIMESTAMP
// //             WHERE id = $1
// //             RETURNING *
// //             `,
// //             [messageId, Number(userId)]
// //         );

// //         return result.rows[0] || null;
// //     } catch (err) {
// //         throw err;
// //     }
// // };


// // // =====================================================
// // // 10. TOGGLE PIN MESSAGE IN CHAT
// // // =====================================================
// // const togglePinMessage = async (messageId) => {
// //     try {
// //         const result = await pool.query(
// //             `
// //             UPDATE chat_messages
// //             SET is_pinned = NOT is_pinned, updated_at = CURRENT_TIMESTAMP
// //             WHERE id = $1
// //             RETURNING *
// //             `,
// //             [messageId]
// //         );

// //         return result.rows[0] || null;
// //     } catch (err) {
// //         throw err;
// //     }
// // };


// // // =====================================================
// // // 11. SEARCH MESSAGES INSIDE A CHAT
// // // =====================================================
// // const searchChatMessages = async (chatId, currentUserId, searchTerm) => {
// //     try {
// //         const result = await pool.query(
// //             `
// //             SELECT *
// //             FROM chat_messages
// //             WHERE chat_id = $1
// //               AND is_deleted_for_everyone = FALSE
// //               AND NOT (deleted_for_users @> to_jsonb($2::int))
// //               AND content ILIKE $3
// //             ORDER BY created_at DESC
// //             `,
// //             [chatId, Number(currentUserId), `%${searchTerm}%`]
// //         );

// //         return result.rows;
// //     } catch (err) {
// //         throw err;
// //     }
// // };


// // module.exports = {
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
// // };


// const pool = require("../../config/connection");

// // =====================================================
// // CREATE CHATS & CHAT MESSAGES TABLES
// // =====================================================
// (async () => {
//     try {
//         await pool.query(`
//             CREATE TABLE IF NOT EXISTS chats (
//                 id SERIAL PRIMARY KEY,
//                 chat_uid VARCHAR(50) UNIQUE NOT NULL,
//                 user1_id INT NOT NULL,
//                 user2_id INT NOT NULL,

//                 last_message TEXT,
//                 last_message_type VARCHAR(30) DEFAULT 'text',
//                 last_message_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

//                 user1_unread INT DEFAULT 0,
//                 user2_unread INT DEFAULT 0,

//                 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
//                 updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

//                 FOREIGN KEY (user1_id) REFERENCES users(id) ON DELETE CASCADE,
//                 FOREIGN KEY (user2_id) REFERENCES users(id) ON DELETE CASCADE,

//                 UNIQUE (user1_id, user2_id),
//                 CHECK (user1_id < user2_id)
//             );
//         `);

//         await pool.query(`
//             CREATE TABLE IF NOT EXISTS chat_messages (
//                 id SERIAL PRIMARY KEY,
//                 chat_id INT NOT NULL,
//                 sender_id INT NOT NULL,
//                 receiver_id INT NOT NULL,

//                 message_type VARCHAR(30) NOT NULL DEFAULT 'text'
//                     CHECK (message_type IN ('text', 'voice', 'image', 'video', 'file', 'sticker')),

//                 content TEXT,
//                 media_url TEXT,
//                 media_duration INT,
//                 file_name VARCHAR(255),
//                 file_size VARCHAR(50),

//                 reply_to_message_id INT,
//                 reactions JSONB DEFAULT '{}'::jsonb,

//                 status VARCHAR(20) DEFAULT 'sent'
//                     CHECK (status IN ('sent', 'delivered', 'read')),
//                 read_at TIMESTAMP,

//                 is_edited BOOLEAN DEFAULT FALSE,
//                 is_pinned BOOLEAN DEFAULT FALSE,
//                 is_deleted_for_everyone BOOLEAN DEFAULT FALSE,
//                 deleted_for_users JSONB DEFAULT '[]'::jsonb,
//                 starred_by JSONB DEFAULT '[]'::jsonb,

//                 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
//                 updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

//                 FOREIGN KEY (chat_id) REFERENCES chats(id) ON DELETE CASCADE,
//                 FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE,
//                 FOREIGN KEY (receiver_id) REFERENCES users(id) ON DELETE CASCADE,
//                 FOREIGN KEY (reply_to_message_id) REFERENCES chat_messages(id) ON DELETE SET NULL
//             );
//         `);

//         await pool.query(`
//             CREATE INDEX IF NOT EXISTS idx_chat_messages_chat_id ON chat_messages(chat_id, created_at DESC);
//             CREATE INDEX IF NOT EXISTS idx_chats_user1 ON chats(user1_id);
//             CREATE INDEX IF NOT EXISTS idx_chats_user2 ON chats(user2_id);
//         `);

//         console.log("Chats and chat_messages tables ready");
//     } catch (err) {
//         console.error("Error creating chat tables:", err.message);
//     }
// })();


// // =====================================================
// // 1. GET OR CREATE 1-ON-1 CHAT ROOM BETWEEN TWO PLAYERS
// // =====================================================
// const getOrCreateChat = async (playerAId, playerBId, chatUid) => {
//     const u1 = Math.min(Number(playerAId), Number(playerBId));
//     const u2 = Math.max(Number(playerAId), Number(playerBId));

//     const existing = await pool.query(
//         `SELECT * FROM chats WHERE user1_id = $1 AND user2_id = $2 LIMIT 1`,
//         [u1, u2]
//     );

//     if (existing.rows[0]) {
//         return existing.rows[0];
//     }

//     const created = await pool.query(
//         `
//         INSERT INTO chats (chat_uid, user1_id, user2_id)
//         VALUES ($1, $2, $3)
//         ON CONFLICT (user1_id, user2_id) DO UPDATE SET updated_at = CURRENT_TIMESTAMP
//         RETURNING *
//         `,
//         [chatUid, u1, u2]
//     );

//     return created.rows[0];
// };


// // =====================================================
// // 2. GET CHAT BY ID OR CHAT_UID
// // =====================================================
// const getChatById = async (identifier) => {
//     const isNumeric = /^\d+$/.test(String(identifier));
//     const column = isNumeric ? "id" : "chat_uid";

//     const result = await pool.query(
//         `SELECT * FROM chats WHERE ${column} = $1 LIMIT 1`,
//         [identifier]
//     );

//     return result.rows[0] || null;
// };


// // =====================================================
// // 3. GET USER'S INBOX / ALL CONVERSATIONS
// // =====================================================
// const getUserChats = async (userId) => {
//     const uid = Number(userId);
//     const result = await pool.query(
//         `
//         SELECT
//             c.id AS chat_id,
//             c.chat_uid,
//             c.last_message,
//             c.last_message_type,
//             c.last_message_at,
//             CASE
//                 WHEN c.user1_id = $1 THEN c.user1_unread
//                 ELSE c.user2_unread
//             END AS unread_count,
//             other_user.id AS player_id,
//             other_user.user_uid AS player_uid,
//             other_user.name AS player_name,
//             other_user.profile_image AS player_image
//         FROM chats c
//         JOIN users other_user
//             ON other_user.id = CASE WHEN c.user1_id = $1 THEN c.user2_id ELSE c.user1_id END
//         WHERE c.user1_id = $1 OR c.user2_id = $1
//         ORDER BY c.last_message_at DESC
//         `,
//         [uid]
//     );

//     return result.rows;
// };


// // =====================================================
// // 4. SEND MESSAGE (RETURNS FULL HYDRATED MESSAGE OBJECT)
// // =====================================================
// const sendMessage = async (msgData) => {
//     const {
//         chat_id,
//         sender_id,
//         receiver_id,
//         message_type = "text",
//         content = null,
//         media_url = null,
//         media_duration = null,
//         file_name = null,
//         file_size = null,
//         reply_to_message_id = null
//     } = msgData;

//     const insertResult = await pool.query(
//         `
//         INSERT INTO chat_messages (
//             chat_id,
//             sender_id,
//             receiver_id,
//             message_type,
//             content,
//             media_url,
//             media_duration,
//             file_name,
//             file_size,
//             reply_to_message_id
//         )
//         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
//         RETURNING id
//         `,
//         [
//             chat_id,
//             sender_id,
//             receiver_id,
//             message_type,
//             content,
//             media_url,
//             media_duration,
//             file_name,
//             file_size,
//             reply_to_message_id
//         ]
//     );

//     const newMessageId = insertResult.rows[0].id;

//     // Preview text for inbox list
//     const previewText =
//         message_type === "text"
//             ? content
//             : message_type === "voice"
//             ? "🎤 Voice message"
//             : message_type === "image"
//             ? "📷 Photo"
//             : message_type === "video"
//             ? "🎥 Video"
//             : message_type === "sticker"
//             ? "💟 Sticker"
//             : `📎 ${file_name || "File"}`;

//     // Update chat room last_message & increment receiver's unread count
//     await pool.query(
//         `
//         UPDATE chats
//         SET
//             last_message = $1,
//             last_message_type = $2,
//             last_message_at = CURRENT_TIMESTAMP,
//             user1_unread = CASE WHEN user1_id = $3 THEN user1_unread + 1 ELSE user1_unread END,
//             user2_unread = CASE WHEN user2_id = $3 THEN user2_unread + 1 ELSE user2_unread END,
//             updated_at = CURRENT_TIMESTAMP
//         WHERE id = $4
//         `,
//         [previewText, message_type, receiver_id, chat_id]
//     );

//     // Fetch full hydrated message with sender & reply details for instant UI rendering
//     const fullMessageResult = await pool.query(
//         `
//         SELECT
//             m.*,
//             sender.name AS sender_name,
//             sender.user_uid AS sender_uid,
//             sender.profile_image AS sender_image,
//             reply.content AS reply_content,
//             reply.message_type AS reply_message_type,
//             reply.sender_id AS reply_sender_id
//         FROM chat_messages m
//         JOIN users sender ON sender.id = m.sender_id
//         LEFT JOIN chat_messages reply ON reply.id = m.reply_to_message_id
//         WHERE m.id = $1
//         `,
//         [newMessageId]
//     );

//     return fullMessageResult.rows[0];
// };


// // =====================================================
// // 5. GET CHAT HISTORY BY CHAT_ID (PAGINATED + REPLY DETAILS)
// // =====================================================
// const getChatMessages = async (chatId, currentUserId, limit = 50, offset = 0) => {
//     const result = await pool.query(
//         `
//         SELECT
//             m.*,
//             sender.name AS sender_name,
//             sender.user_uid AS sender_uid,
//             sender.profile_image AS sender_image,
//             reply.content AS reply_content,
//             reply.message_type AS reply_message_type,
//             reply.sender_id AS reply_sender_id
//         FROM chat_messages m
//         JOIN users sender ON sender.id = m.sender_id
//         LEFT JOIN chat_messages reply ON reply.id = m.reply_to_message_id
//         WHERE m.chat_id = $1
//           AND NOT (m.deleted_for_users @> to_jsonb($2::int))
//         ORDER BY m.created_at DESC
//         LIMIT $3 OFFSET $4
//         `,
//         [chatId, Number(currentUserId), limit, offset]
//     );

//     return result.rows.reverse();
// };


// // =====================================================
// // 6. MARK MESSAGES AS DELIVERED OR READ
// // =====================================================
// const markMessagesRead = async (chatId, readerId) => {
//     const uid = Number(readerId);

//     const updated = await pool.query(
//         `
//         UPDATE chat_messages
//         SET
//             status = 'read',
//             read_at = CURRENT_TIMESTAMP,
//             updated_at = CURRENT_TIMESTAMP
//         WHERE chat_id = $1
//           AND receiver_id = $2
//           AND status != 'read'
//         RETURNING id, sender_id
//         `,
//         [chatId, uid]
//     );

//     await pool.query(
//         `
//         UPDATE chats
//         SET
//             user1_unread = CASE WHEN user1_id = $1 THEN 0 ELSE user1_unread END,
//             user2_unread = CASE WHEN user2_id = $1 THEN 0 ELSE user2_unread END
//         WHERE id = $2
//         `,
//         [uid, chatId]
//     );

//     return updated.rows;
// };


// // =====================================================
// // 7. REACT / UNREACT TO A MESSAGE WITH EMOJI
// // =====================================================
// const toggleMessageReaction = async (messageId, userId, emoji) => {
//     const existing = await pool.query(
//         `SELECT reactions FROM chat_messages WHERE id = $1`,
//         [messageId]
//     );

//     if (!existing.rows[0]) return null;

//     const reactions = existing.rows[0].reactions || {};
//     const key = String(userId);

//     if (!emoji || reactions[key] === emoji) {
//         delete reactions[key];
//     } else {
//         reactions[key] = emoji;
//     }

//     const result = await pool.query(
//         `
//         UPDATE chat_messages
//         SET reactions = $1::jsonb, updated_at = CURRENT_TIMESTAMP
//         WHERE id = $2
//         RETURNING *
//         `,
//         [JSON.stringify(reactions), messageId]
//     );

//     return result.rows[0];
// };


// // =====================================================
// // 8. EDIT TEXT MESSAGE (SENDER ONLY)
// // =====================================================
// const editMessage = async (messageId, senderId, newContent) => {
//     const result = await pool.query(
//         `
//         UPDATE chat_messages
//         SET
//             content = $1,
//             is_edited = TRUE,
//             updated_at = CURRENT_TIMESTAMP
//         WHERE id = $2
//           AND sender_id = $3
//           AND message_type = 'text'
//           AND is_deleted_for_everyone = FALSE
//         RETURNING *
//         `,
//         [newContent, messageId, senderId]
//     );

//     return result.rows[0] || null;
// };


// // =====================================================
// // 9. DELETE MESSAGE ("FOR ME" OR "FOR EVERYONE")
// // =====================================================
// const deleteMessage = async (messageId, userId, deleteForEveryone = false) => {
//     if (deleteForEveryone) {
//         const result = await pool.query(
//             `
//             UPDATE chat_messages
//             SET
//                 content = 'This message was deleted',
//                 media_url = NULL,
//                 is_deleted_for_everyone = TRUE,
//                 updated_at = CURRENT_TIMESTAMP
//             WHERE id = $1 AND sender_id = $2
//             RETURNING *
//             `,
//             [messageId, userId]
//         );
//         return result.rows[0] || null;
//     }

//     const result = await pool.query(
//         `
//         UPDATE chat_messages
//         SET
//             deleted_for_users = CASE
//                 WHEN NOT (deleted_for_users @> to_jsonb($2::int))
//                 THEN deleted_for_users || to_jsonb($2::int)
//                 ELSE deleted_for_users
//             END,
//             updated_at = CURRENT_TIMESTAMP
//         WHERE id = $1
//         RETURNING *
//         `,
//         [messageId, Number(userId)]
//     );

//     return result.rows[0] || null;
// };


// // =====================================================
// // 10. TOGGLE PIN MESSAGE IN CHAT
// // =====================================================
// const togglePinMessage = async (messageId) => {
//     const result = await pool.query(
//         `
//         UPDATE chat_messages
//         SET is_pinned = NOT is_pinned, updated_at = CURRENT_TIMESTAMP
//         WHERE id = $1
//         RETURNING *
//         `,
//         [messageId]
//     );

//     return result.rows[0] || null;
// };


// // =====================================================
// // 11. SEARCH MESSAGES INSIDE A CHAT
// // =====================================================
// const searchChatMessages = async (chatId, currentUserId, searchTerm) => {
//     const result = await pool.query(
//         `
//         SELECT *
//         FROM chat_messages
//         WHERE chat_id = $1
//           AND is_deleted_for_everyone = FALSE
//           AND NOT (deleted_for_users @> to_jsonb($2::int))
//           AND content ILIKE $3
//         ORDER BY created_at DESC
//         `,
//         [chatId, Number(currentUserId), `%${searchTerm}%`]
//     );

//     return result.rows;
// };


// module.exports = {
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
// };

const pool = require("../../config/connection");

// =====================================================
// CREATE / MIGRATE CHATS, MESSAGES & USER PRESENCE COLUMNS
// =====================================================
(async () => {
    try {
        await pool.query(`
            CREATE TABLE IF NOT EXISTS chats (
                id SERIAL PRIMARY KEY,
                chat_uid VARCHAR(50) UNIQUE NOT NULL,
                user1_id INT NOT NULL,
                user2_id INT NOT NULL,

                last_message TEXT,
                last_message_type VARCHAR(30) DEFAULT 'text',
                last_message_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

                user1_unread INT DEFAULT 0,
                user2_unread INT DEFAULT 0,

                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

                FOREIGN KEY (user1_id) REFERENCES users(id) ON DELETE CASCADE,
                FOREIGN KEY (user2_id) REFERENCES users(id) ON DELETE CASCADE,

                UNIQUE (user1_id, user2_id),
                CHECK (user1_id < user2_id)
            );
        `);

        await pool.query(`
            CREATE TABLE IF NOT EXISTS chat_messages (
                id SERIAL PRIMARY KEY,
                chat_id INT NOT NULL,
                sender_id INT NOT NULL,
                receiver_id INT NOT NULL,

                message_type VARCHAR(30) NOT NULL DEFAULT 'text'
                    CHECK (message_type IN ('text', 'voice', 'image', 'video', 'file', 'sticker')),

                content TEXT,
                media_url TEXT,
                media_duration INT,
                waveform JSONB DEFAULT '[]'::jsonb,
                is_voice_played BOOLEAN DEFAULT FALSE,
                file_name VARCHAR(255),
                file_size VARCHAR(50),

                reply_to_message_id INT,
                reactions JSONB DEFAULT '{}'::jsonb,

                status VARCHAR(20) DEFAULT 'sent'
                    CHECK (status IN ('sent', 'delivered', 'read')),
                read_at TIMESTAMP,

                is_edited BOOLEAN DEFAULT FALSE,
                is_pinned BOOLEAN DEFAULT FALSE,
                is_deleted_for_everyone BOOLEAN DEFAULT FALSE,
                deleted_for_users JSONB DEFAULT '[]'::jsonb,
                starred_by JSONB DEFAULT '[]'::jsonb,

                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

                FOREIGN KEY (chat_id) REFERENCES chats(id) ON DELETE CASCADE,
                FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE,
                FOREIGN KEY (receiver_id) REFERENCES users(id) ON DELETE CASCADE,
                FOREIGN KEY (reply_to_message_id) REFERENCES chat_messages(id) ON DELETE SET NULL
            );
        `);

        // Ensure voice & online status columns exist on existing tables
        await pool.query(`
            ALTER TABLE chat_messages ADD COLUMN IF NOT EXISTS waveform JSONB DEFAULT '[]'::jsonb;
            ALTER TABLE chat_messages ADD COLUMN IF NOT EXISTS is_voice_played BOOLEAN DEFAULT FALSE;
            ALTER TABLE users ADD COLUMN IF NOT EXISTS is_online BOOLEAN DEFAULT FALSE;
            ALTER TABLE users ADD COLUMN IF NOT EXISTS last_seen TIMESTAMP DEFAULT CURRENT_TIMESTAMP;
        `);

        await pool.query(`
            CREATE INDEX IF NOT EXISTS idx_chat_messages_chat_id ON chat_messages(chat_id, created_at DESC);
            CREATE INDEX IF NOT EXISTS idx_chats_user1 ON chats(user1_id);
            CREATE INDEX IF NOT EXISTS idx_chats_user2 ON chats(user2_id);
        `);

        console.log("Chats, voice notes & online status tables ready");
    } catch (err) {
        console.error("Error creating chat tables:", err.message);
    }
})();


// =====================================================
// 1. GET OR CREATE 1-ON-1 CHAT ROOM
// =====================================================
const getOrCreateChat = async (playerAId, playerBId, chatUid) => {
    const u1 = Math.min(Number(playerAId), Number(playerBId));
    const u2 = Math.max(Number(playerAId), Number(playerBId));

    const existing = await pool.query(
        `SELECT * FROM chats WHERE user1_id = $1 AND user2_id = $2 LIMIT 1`,
        [u1, u2]
    );

    if (existing.rows[0]) {
        return existing.rows[0];
    }

    const created = await pool.query(
        `
        INSERT INTO chats (chat_uid, user1_id, user2_id)
        VALUES ($1, $2, $3)
        ON CONFLICT (user1_id, user2_id) DO UPDATE SET updated_at = CURRENT_TIMESTAMP
        RETURNING *
        `,
        [chatUid, u1, u2]
    );

    return created.rows[0];
};


// =====================================================
// 2. GET CHAT BY ID OR CHAT_UID
// =====================================================
const getChatById = async (identifier) => {
    const isNumeric = /^\d+$/.test(String(identifier));
    const column = isNumeric ? "id" : "chat_uid";

    const result = await pool.query(
        `SELECT * FROM chats WHERE ${column} = $1 LIMIT 1`,
        [identifier]
    );

    return result.rows[0] || null;
};


// =====================================================
// 3. GET USER'S INBOX (WITH ONLINE STATUS & LAST SEEN)
// =====================================================
const getUserChats = async (userId) => {
    const uid = Number(userId);
    const result = await pool.query(
        `
        SELECT
            c.id AS chat_id,
            c.chat_uid,
            c.last_message,
            c.last_message_type,
            c.last_message_at,
            CASE
                WHEN c.user1_id = $1 THEN c.user1_unread
                ELSE c.user2_unread
            END AS unread_count,
            other_user.id AS player_id,
            other_user.user_uid AS player_uid,
            other_user.name AS player_name,
            other_user.profile_image AS player_image,
            other_user.is_online AS player_is_online,
            other_user.last_seen AS player_last_seen
        FROM chats c
        JOIN users other_user
            ON other_user.id = CASE WHEN c.user1_id = $1 THEN c.user2_id ELSE c.user1_id END
        WHERE c.user1_id = $1 OR c.user2_id = $1
        ORDER BY c.last_message_at DESC
        `,
        [uid]
    );

    return result.rows;
};


// =====================================================
// 4. SEND MESSAGE (TEXT, VOICE NOTE, IMAGE, VIDEO, FILE)
// =====================================================
const sendMessage = async (msgData) => {
    const {
        chat_id,
        sender_id,
        receiver_id,
        message_type = "text",
        content = null,
        media_url = null,
        media_duration = null,
        waveform = [],
        file_name = null,
        file_size = null,
        reply_to_message_id = null
    } = msgData;

    const insertResult = await pool.query(
        `
        INSERT INTO chat_messages (
            chat_id,
            sender_id,
            receiver_id,
            message_type,
            content,
            media_url,
            media_duration,
            waveform,
            file_name,
            file_size,
            reply_to_message_id
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, $9, $10, $11)
        RETURNING id
        `,
        [
            chat_id,
            sender_id,
            receiver_id,
            message_type,
            content,
            media_url,
            media_duration,
            JSON.stringify(Array.isArray(waveform) ? waveform : []),
            file_name,
            file_size,
            reply_to_message_id
        ]
    );

    const newMessageId = insertResult.rows[0].id;

    const previewText =
        message_type === "text"
            ? content
            : message_type === "voice"
            ? `🎤 Voice message (${media_duration || 0}s)`
            : message_type === "image"
            ? "📷 Photo"
            : message_type === "video"
            ? "🎥 Video"
            : message_type === "sticker"
            ? "💟 Sticker"
            : `📎 ${file_name || "File"}`;

    await pool.query(
        `
        UPDATE chats
        SET
            last_message = $1,
            last_message_type = $2,
            last_message_at = CURRENT_TIMESTAMP,
            user1_unread = CASE WHEN user1_id = $3 THEN user1_unread + 1 ELSE user1_unread END,
            user2_unread = CASE WHEN user2_id = $3 THEN user2_unread + 1 ELSE user2_unread END,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $4
        `,
        [previewText, message_type, receiver_id, chat_id]
    );

    const fullMessageResult = await pool.query(
        `
        SELECT
            m.*,
            sender.name AS sender_name,
            sender.user_uid AS sender_uid,
            sender.profile_image AS sender_image,
            reply.content AS reply_content,
            reply.message_type AS reply_message_type,
            reply.sender_id AS reply_sender_id
        FROM chat_messages m
        JOIN users sender ON sender.id = m.sender_id
        LEFT JOIN chat_messages reply ON reply.id = m.reply_to_message_id
        WHERE m.id = $1
        `,
        [newMessageId]
    );

    return fullMessageResult.rows[0];
};


// =====================================================
// 5. GET CHAT HISTORY
// =====================================================
const getChatMessages = async (chatId, currentUserId, limit = 50, offset = 0) => {
    const result = await pool.query(
        `
        SELECT
            m.*,
            sender.name AS sender_name,
            sender.user_uid AS sender_uid,
            sender.profile_image AS sender_image,
            reply.content AS reply_content,
            reply.message_type AS reply_message_type,
            reply.sender_id AS reply_sender_id
        FROM chat_messages m
        JOIN users sender ON sender.id = m.sender_id
        LEFT JOIN chat_messages reply ON reply.id = m.reply_to_message_id
        WHERE m.chat_id = $1
          AND NOT (m.deleted_for_users @> to_jsonb($2::int))
        ORDER BY m.created_at DESC
        LIMIT $3 OFFSET $4
        `,
        [chatId, Number(currentUserId), limit, offset]
    );

    return result.rows.reverse();
};


// =====================================================
// 6. MARK VOICE NOTE AS PLAYED
// =====================================================
const markVoiceNotePlayed = async (messageId, listenerId) => {
    const result = await pool.query(
        `
        UPDATE chat_messages
        SET
            is_voice_played = TRUE,
            status = 'read',
            read_at = COALESCE(read_at, CURRENT_TIMESTAMP),
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $1
          AND receiver_id = $2
          AND message_type = 'voice'
        RETURNING *
        `,
        [messageId, Number(listenerId)]
    );

    return result.rows[0] || null;
};


// =====================================================
// 7. MARK MESSAGES AS READ
// =====================================================
const markMessagesRead = async (chatId, readerId) => {
    const uid = Number(readerId);

    const updated = await pool.query(
        `
        UPDATE chat_messages
        SET
            status = 'read',
            read_at = CURRENT_TIMESTAMP,
            updated_at = CURRENT_TIMESTAMP
        WHERE chat_id = $1
          AND receiver_id = $2
          AND status != 'read'
        RETURNING id, sender_id
        `,
        [chatId, uid]
    );

    await pool.query(
        `
        UPDATE chats
        SET
            user1_unread = CASE WHEN user1_id = $1 THEN 0 ELSE user1_unread END,
            user2_unread = CASE WHEN user2_id = $1 THEN 0 ELSE user2_unread END
        WHERE id = $2
        `,
        [uid, chatId]
    );

    return updated.rows;
};


// =====================================================
// 8. REACT / UNREACT TO MESSAGE
// =====================================================
const toggleMessageReaction = async (messageId, userId, emoji) => {
    const existing = await pool.query(
        `SELECT reactions FROM chat_messages WHERE id = $1`,
        [messageId]
    );

    if (!existing.rows[0]) return null;

    const reactions = existing.rows[0].reactions || {};
    const key = String(userId);

    if (!emoji || reactions[key] === emoji) {
        delete reactions[key];
    } else {
        reactions[key] = emoji;
    }

    const result = await pool.query(
        `
        UPDATE chat_messages
        SET reactions = $1::jsonb, updated_at = CURRENT_TIMESTAMP
        WHERE id = $2
        RETURNING *
        `,
        [JSON.stringify(reactions), messageId]
    );

    return result.rows[0];
};


// =====================================================
// 9. EDIT TEXT MESSAGE
// =====================================================
const editMessage = async (messageId, senderId, newContent) => {
    const result = await pool.query(
        `
        UPDATE chat_messages
        SET
            content = $1,
            is_edited = TRUE,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $2
          AND sender_id = $3
          AND message_type = 'text'
          AND is_deleted_for_everyone = FALSE
        RETURNING *
        `,
        [newContent, messageId, senderId]
    );

    return result.rows[0] || null;
};


// =====================================================
// 10. DELETE MESSAGE
// =====================================================
const deleteMessage = async (messageId, userId, deleteForEveryone = false) => {
    if (deleteForEveryone) {
        const result = await pool.query(
            `
            UPDATE chat_messages
            SET
                content = 'This message was deleted',
                media_url = NULL,
                is_deleted_for_everyone = TRUE,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = $1 AND sender_id = $2
            RETURNING *
            `,
            [messageId, userId]
        );
        return result.rows[0] || null;
    }

    const result = await pool.query(
        `
        UPDATE chat_messages
        SET
            deleted_for_users = CASE
                WHEN NOT (deleted_for_users @> to_jsonb($2::int))
                THEN deleted_for_users || to_jsonb($2::int)
                ELSE deleted_for_users
            END,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $1
        RETURNING *
        `,
        [messageId, Number(userId)]
    );

    return result.rows[0] || null;
};


// =====================================================
// 11. PIN / UNPIN MESSAGE
// =====================================================
const togglePinMessage = async (messageId) => {
    const result = await pool.query(
        `
        UPDATE chat_messages
        SET is_pinned = NOT is_pinned, updated_at = CURRENT_TIMESTAMP
        WHERE id = $1
        RETURNING *
        `,
        [messageId]
    );

    return result.rows[0] || null;
};


// =====================================================
// 12. SEARCH MESSAGES
// =====================================================
const searchChatMessages = async (chatId, currentUserId, searchTerm) => {
    const result = await pool.query(
        `
        SELECT *
        FROM chat_messages
        WHERE chat_id = $1
          AND is_deleted_for_everyone = FALSE
          AND NOT (deleted_for_users @> to_jsonb($2::int))
          AND content ILIKE $3
        ORDER BY created_at DESC
        `,
        [chatId, Number(currentUserId), `%${searchTerm}%`]
    );

    return result.rows;
};


// =====================================================
// 13. SET USER ONLINE / OFFLINE STATUS
// =====================================================
const setUserOnlineStatus = async (userId, isOnline) => {
    const result = await pool.query(
        `
        UPDATE users
        SET
            is_online = $1,
            last_seen = CURRENT_TIMESTAMP
        WHERE id = $2
        RETURNING id, name, is_online, last_seen
        `,
        [Boolean(isOnline), Number(userId)]
    );
    return result.rows[0] || null;
};


// =====================================================
// 14. GET USER ONLINE STATUS & LAST SEEN
// =====================================================
const getUserOnlineStatus = async (userId) => {
    const result = await pool.query(
        `
        SELECT id AS user_id, name, is_online, last_seen
        FROM users
        WHERE id = $1
        LIMIT 1
        `,
        [Number(userId)]
    );
    return result.rows[0] || null;
};


module.exports = {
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
    setUserOnlineStatus,
    getUserOnlineStatus
};