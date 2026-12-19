const pool = require("../../config/connection");

// =====================================================
// CREATE ROOM LIVE CHAT MESSAGES TABLE
// =====================================================
(async () => {
    try {
        await pool.query(`
            CREATE TABLE IF NOT EXISTS room_messages (
                id SERIAL PRIMARY KEY,
                room_uid VARCHAR(50) NOT NULL,
                room_member_uid VARCHAR(50) NOT NULL,         -- Primary sender identifier inside the room
                sender_user_id INT NOT NULL,

                message_type VARCHAR(30) NOT NULL DEFAULT 'text'
                    CHECK (message_type IN ('text', 'voice', 'image', 'sticker', 'gift', 'system')),

                content TEXT,
                media_url TEXT,
                media_duration INT,
                waveform JSONB DEFAULT '[]'::jsonb,

                reply_to_message_id INT,
                mentions JSONB DEFAULT '[]'::jsonb,          -- Array of room_member_uids: ["RM-xxxx", "RM-yyyy"]
                reactions JSONB DEFAULT '{}'::jsonb,         -- { "RM-xxxx": "🔥" }

                is_pinned BOOLEAN DEFAULT FALSE,
                is_deleted BOOLEAN DEFAULT FALSE,

                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

                FOREIGN KEY (room_uid) REFERENCES rooms(room_uid) ON DELETE CASCADE,
                FOREIGN KEY (room_member_uid) REFERENCES room_members(room_member_uid) ON DELETE CASCADE,
                FOREIGN KEY (sender_user_id) REFERENCES users(id) ON DELETE CASCADE,
                FOREIGN KEY (reply_to_message_id) REFERENCES room_messages(id) ON DELETE SET NULL
            );
        `);

        await pool.query(`
            CREATE INDEX IF NOT EXISTS idx_room_messages_room_uid ON room_messages(room_uid, created_at DESC);
            CREATE INDEX IF NOT EXISTS idx_room_messages_member_uid ON room_messages(room_member_uid);
        `);

        console.log("Room live chat (room_messages) table ready");
    } catch (err) {
        console.error("Error creating room_messages table:", err.message);
    }
})();


// =====================================================
// 1. RESOLVE ROOM MEMBER BY USER_ID OR ROOM_MEMBER_UID
// =====================================================
const getRoomMemberIdentity = async (room_uid, { user_id = null, room_member_uid = null }) => {
    const condition = room_member_uid
        ? `rm.room_uid = $1 AND rm.room_member_uid = $2`
        : `rm.room_uid = $1 AND rm.user_id = $2`;
    const param = room_member_uid || Number(user_id);

    const res = await pool.query(
        `
        SELECT
            rm.id,
            rm.room_member_uid,
            rm.room_uid,
            rm.user_id,
            rm.mic_allowed,
            rm.group_role,
            rm.seat_no,
            u.name AS member_name,
            u.user_uid AS user_uid,
            u.profile_image AS member_image,
            r.is_active AS room_is_active,
            r.muted_members,
            r.muted_seats
        FROM room_members rm
        JOIN users u ON u.id = rm.user_id
        JOIN rooms r ON r.room_uid = rm.room_uid
        WHERE ${condition}
        LIMIT 1
        `,
        [room_uid, param]
    );

    return res.rows[0] || null;
};


// =====================================================
// 2. SEND LIVE ROOM CHAT MESSAGE (IDENTIFIED BY room_member_uid)
// =====================================================
const sendRoomMessage = async ({
    room_uid,
    room_member_uid,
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
        INSERT INTO room_messages (
            room_uid, room_member_uid, sender_user_id, message_type,
            content, media_url, media_duration, waveform, reply_to_message_id, mentions
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, $9, $10::jsonb)
        RETURNING id
        `,
        [
            room_uid,
            room_member_uid,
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

    // Fetch hydrated message with room_member_uid, seat_no, group_role & reply info
    const fullRes = await pool.query(
        `
        SELECT
            m.*,
            rm.group_role AS sender_role,
            rm.seat_no AS sender_seat_no,
            rm.mic_allowed AS sender_mic_allowed,
            u.name AS sender_name,
            u.profile_image AS sender_image,
            reply.room_member_uid AS reply_member_uid,
            reply.content AS reply_content,
            reply.message_type AS reply_message_type
        FROM room_messages m
        JOIN room_members rm ON rm.room_member_uid = m.room_member_uid
        JOIN users u ON u.id = m.sender_user_id
        LEFT JOIN room_messages reply ON reply.id = m.reply_to_message_id
        WHERE m.id = $1
        `,
        [newMsgId]
    );

    return fullRes.rows[0];
};


// =====================================================
// 3. GET ROOM CHAT HISTORY (PAGINATED)
// =====================================================
const getRoomMessages = async (room_uid, limit = 50, offset = 0) => {
    const res = await pool.query(
        `
        SELECT
            m.*,
            rm.group_role AS sender_role,
            rm.seat_no AS sender_seat_no,
            rm.mic_allowed AS sender_mic_allowed,
            u.name AS sender_name,
            u.profile_image AS sender_image,
            reply.room_member_uid AS reply_member_uid,
            reply.content AS reply_content,
            reply.message_type AS reply_message_type
        FROM room_messages m
        LEFT JOIN room_members rm ON rm.room_member_uid = m.room_member_uid
        JOIN users u ON u.id = m.sender_user_id
        LEFT JOIN room_messages reply ON reply.id = m.reply_to_message_id
        WHERE m.room_uid = $1 AND m.is_deleted = FALSE
        ORDER BY m.created_at DESC
        LIMIT $2 OFFSET $3
        `,
        [room_uid, limit, offset]
    );

    return res.rows.reverse();
};


// =====================================================
// 4. REACT TO ROOM MESSAGE (KEYED BY room_member_uid)
// =====================================================
const toggleRoomMessageReaction = async (messageId, room_member_uid, emoji) => {
    const existing = await pool.query(
        `SELECT reactions, room_uid FROM room_messages WHERE id = $1 AND is_deleted = FALSE`,
        [messageId]
    );
    if (!existing.rows[0]) return null;

    const reactions = existing.rows[0].reactions || {};
    if (!emoji || reactions[room_member_uid] === emoji) {
        delete reactions[room_member_uid];
    } else {
        reactions[room_member_uid] = emoji;
    }

    const res = await pool.query(
        `
        UPDATE room_messages
        SET reactions = $1::jsonb, updated_at = CURRENT_TIMESTAMP
        WHERE id = $2
        RETURNING *
        `,
        [JSON.stringify(reactions), messageId]
    );

    return res.rows[0];
};


// =====================================================
// 5. PIN / UNPIN & DELETE ROOM MESSAGE (LEADER OR SENDER)
// =====================================================
const togglePinRoomMessage = async (messageId) => {
    const res = await pool.query(
        `
        UPDATE room_messages
        SET is_pinned = NOT is_pinned, updated_at = CURRENT_TIMESTAMP
        WHERE id = $1 AND is_deleted = FALSE
        RETURNING *
        `,
        [messageId]
    );
    return res.rows[0] || null;
};

const deleteRoomMessage = async (messageId, room_member_uid, isLeaderOrSpecial = false) => {
    const query = isLeaderOrSpecial
        ? `UPDATE room_messages SET is_deleted = TRUE, content = 'Message removed by host', media_url = NULL, updated_at = CURRENT_TIMESTAMP WHERE id = $1 RETURNING *`
        : `UPDATE room_messages SET is_deleted = TRUE, content = 'Message deleted', media_url = NULL, updated_at = CURRENT_TIMESTAMP WHERE id = $1 AND room_member_uid = $2 RETURNING *`;

    const params = isLeaderOrSpecial ? [messageId] : [messageId, room_member_uid];
    const res = await pool.query(query, params);
    return res.rows[0] || null;
};


// =====================================================
// 6. GET LIVE AUDIO STAGE STATE (ALL SEATED & ACTIVE SPEAKERS)
// =====================================================
const getRoomAudioStageState = async (room_uid) => {
    const roomRes = await pool.query(
        `SELECT room_uid, room_name, total_seats, seats, available_seats, locked_seats, muted_seats, muted_members, is_active
         FROM rooms WHERE room_uid = $1`,
        [room_uid]
    );
    if (!roomRes.rows[0]) return null;

    const membersRes = await pool.query(
        `
        SELECT
            rm.room_member_uid,
            rm.user_id,
            rm.seat_no,
            rm.mic_allowed,
            rm.group_role,
            u.name AS member_name,
            u.profile_image AS member_image
        FROM room_members rm
        JOIN users u ON u.id = rm.user_id
        WHERE rm.room_uid = $1
        ORDER BY rm.seat_no ASC NULLS LAST, rm.joined_at ASC
        `,
        [room_uid]
    );

    return {
        room: roomRes.rows[0],
        members: membersRes.rows
    };
};


module.exports = {
    getRoomMemberIdentity,
    sendRoomMessage,
    getRoomMessages,
    toggleRoomMessageReaction,
    togglePinRoomMessage,
    deleteRoomMessage,
    getRoomAudioStageState
};