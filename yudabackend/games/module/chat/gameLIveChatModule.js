const pool = require("../../../config/connection");

// =====================================================
// CREATE GAME LIVE CHAT MESSAGES TABLE
// =====================================================
(async () => {
    try {
        await pool.query(`
            CREATE TABLE IF NOT EXISTS game_messages (
                id SERIAL PRIMARY KEY,
                game_uid VARCHAR(50) NOT NULL,
                player_uid VARCHAR(50),                       -- Optional in-game player identifier
                sender_user_id INT NOT NULL,

                message_type VARCHAR(30) NOT NULL DEFAULT 'text'
                    CHECK (message_type IN ('text', 'voice', 'sticker', 'quick_chat', 'gift', 'system')),

                content TEXT,
                media_url TEXT,                               -- Used for voice notes / stickers
                media_duration INT,                           -- Voice note duration (seconds)
                waveform JSONB DEFAULT '[]'::jsonb,           -- Voice note waveform data

                reply_to_message_id INT,
                mentions JSONB DEFAULT '[]'::jsonb,           -- Array of user_uids or player_uids
                reactions JSONB DEFAULT '{}'::jsonb,          -- { "user_id_or_player_uid": "🔥" }

                is_pinned BOOLEAN DEFAULT FALSE,
                is_deleted BOOLEAN DEFAULT FALSE,

                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

                FOREIGN KEY (sender_user_id) REFERENCES users(id) ON DELETE CASCADE,
                FOREIGN KEY (reply_to_message_id) REFERENCES game_messages(id) ON DELETE SET NULL
            );
        `);

        await pool.query(`
            CREATE INDEX IF NOT EXISTS idx_game_messages_game_uid ON game_messages(game_uid, created_at DESC);
            CREATE INDEX IF NOT EXISTS idx_game_messages_sender_id ON game_messages(sender_user_id);
        `);

        console.log("Game live chat (game_messages) table ready");
    } catch (err) {
        console.error("Error creating game_messages table:", err.message);
    }
})();


// =====================================================
// 1. RESOLVE SENDER / PLAYER IDENTITY
// =====================================================
const getGameSenderIdentity = async ({ user_id = null, user_uid = null }) => {
    const condition = user_uid ? `u.user_uid = $1` : `u.id = $1`;
    const param = user_uid || Number(user_id);

    const res = await pool.query(
        `
        SELECT
            u.id AS user_id,
            u.user_uid,
            u.name AS sender_name,
            u.profile_image AS sender_image
        FROM users u
        WHERE ${condition}
        LIMIT 1
        `,
        [param]
    );

    return res.rows[0] || null;
};


// =====================================================
// 2. SEND LIVE GAME CHAT MESSAGE (NO IMAGE SUPPORT)
// =====================================================
const sendGameMessage = async ({
    game_uid,
    player_uid = null,
    sender_user_id,
    message_type = "text",
    content = null,
    media_url = null,
    media_duration = null,
    waveform = [],
    reply_to_message_id = null,
    mentions = []
}) => {
    const insertRes = await pool.query(
        `
        INSERT INTO game_messages (
            game_uid, player_uid, sender_user_id, message_type,
            content, media_url, media_duration, waveform, reply_to_message_id, mentions
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, $9, $10::jsonb)
        RETURNING id
        `,
        [
            game_uid,
            player_uid,
            sender_user_id,
            message_type,
            content,
            media_url,
            media_duration,
            JSON.stringify(Array.isArray(waveform) ? waveform : []),
            reply_to_message_id,
            JSON.stringify(Array.isArray(mentions) ? mentions : [])
        ]
    );

    const newMsgId = insertRes.rows[0].id;

    // Fetch hydrated message with sender & reply details
    const fullRes = await pool.query(
        `
        SELECT
            m.*,
            u.user_uid AS sender_user_uid,
            u.name AS sender_name,
            u.profile_image AS sender_image,
            reply.sender_user_id AS reply_sender_user_id,
            reply.player_uid AS reply_player_uid,
            reply.content AS reply_content,
            reply.message_type AS reply_message_type
        FROM game_messages m
        JOIN users u ON u.id = m.sender_user_id
        LEFT JOIN game_messages reply ON reply.id = m.reply_to_message_id
        WHERE m.id = $1
        `,
        [newMsgId]
    );

    return fullRes.rows[0];
};


// =====================================================
// 3. GET GAME CHAT HISTORY (PAGINATED)
// =====================================================
const getGameMessages = async (game_uid, limit = 50, offset = 0) => {
    const res = await pool.query(
        `
        SELECT
            m.*,
            u.user_uid AS sender_user_uid,
            u.name AS sender_name,
            u.profile_image AS sender_image,
            reply.sender_user_id AS reply_sender_user_id,
            reply.player_uid AS reply_player_uid,
            reply.content AS reply_content,
            reply.message_type AS reply_message_type
        FROM game_messages m
        JOIN users u ON u.id = m.sender_user_id
        LEFT JOIN game_messages reply ON reply.id = m.reply_to_message_id
        WHERE m.game_uid = $1 AND m.is_deleted = FALSE
        ORDER BY m.created_at DESC
        LIMIT $2 OFFSET $3
        `,
        [game_uid, limit, offset]
    );

    return res.rows.reverse();
};


// =====================================================
// 4. REACT TO GAME MESSAGE
// =====================================================
const toggleGameMessageReaction = async (messageId, reactorKey, emoji) => {
    const existing = await pool.query(
        `SELECT reactions, game_uid FROM game_messages WHERE id = $1 AND is_deleted = FALSE`,
        [messageId]
    );
    if (!existing.rows[0]) return null;

    const reactions = existing.rows[0].reactions || {};
    const key = String(reactorKey);

    if (!emoji || reactions[key] === emoji) {
        delete reactions[key];
    } else {
        reactions[key] = emoji;
    }

    const res = await pool.query(
        `
        UPDATE game_messages
        SET reactions = $1::jsonb, updated_at = CURRENT_TIMESTAMP
        WHERE id = $2
        RETURNING *
        `,
        [JSON.stringify(reactions), messageId]
    );

    return res.rows[0];
};


// =====================================================
// 5. PIN / UNPIN & DELETE GAME MESSAGE (HOST OR SENDER)
// =====================================================
const togglePinGameMessage = async (messageId) => {
    const res = await pool.query(
        `
        UPDATE game_messages
        SET is_pinned = NOT is_pinned, updated_at = CURRENT_TIMESTAMP
        WHERE id = $1 AND is_deleted = FALSE
        RETURNING *
        `,
        [messageId]
    );
    return res.rows[0] || null;
};

const deleteGameMessage = async (messageId, sender_user_id, isHost = false) => {
    const query = isHost
        ? `UPDATE game_messages SET is_deleted = TRUE, content = 'Message removed by host', media_url = NULL, updated_at = CURRENT_TIMESTAMP WHERE id = $1 RETURNING *`
        : `UPDATE game_messages SET is_deleted = TRUE, content = 'Message deleted', media_url = NULL, updated_at = CURRENT_TIMESTAMP WHERE id = $1 AND sender_user_id = $2 RETURNING *`;

    const params = isHost ? [messageId] : [messageId, sender_user_id];
    const res = await pool.query(query, params);
    return res.rows[0] || null;
};


// =====================================================
// 6. CLEAR GAME CHAT (OPTIONAL - ON MATCH END)
// =====================================================
const clearGameMessages = async (game_uid) => {
    const res = await pool.query(
        `DELETE FROM game_messages WHERE game_uid = $1 RETURNING id`,
        [game_uid]
    );
    return res.rowCount;
};


module.exports = {
    getGameSenderIdentity,
    sendGameMessage,
    getGameMessages,
    toggleGameMessageReaction,
    togglePinGameMessage,
    deleteGameMessage,
    clearGameMessages
};