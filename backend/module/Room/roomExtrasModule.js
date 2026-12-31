const pool = require("../../config/connection"); //ghazi added

// ===================================================== //ghazi added
// ROOM SETTINGS, ADMIN RECORDS, PERMISSIONS & EVENTS    //ghazi added
// ===================================================== //ghazi added
(async () => { //ghazi added
    try { //ghazi added
        await pool.query(`
            CREATE TABLE IF NOT EXISTS room_settings (
                room_uid VARCHAR(60) PRIMARY KEY,
                cover_gradient TEXT NULL,
                announcement TEXT DEFAULT '',
                theme_id VARCHAR(50) DEFAULT 'default',
                high_quality_sound BOOLEAN DEFAULT TRUE,
                apply_mic_rule VARCHAR(30) DEFAULT 'anyone',
                enable_camera BOOLEAN DEFAULT TRUE,
                camera_apply_rule VARCHAR(30) DEFAULT 'anyone',
                screen_recording_protection BOOLEAN DEFAULT FALSE,
                salute_auto_launch BOOLEAN DEFAULT TRUE,
                entry_policy VARCHAR(30) DEFAULT 'open',
                mic_policy VARCHAR(30) DEFAULT 'open',
                chat_policy VARCHAR(30) DEFAULT 'enabled',
                lucky_bag_policy VARCHAR(30) DEFAULT 'everyone',
                accept_room_link_invite BOOLEAN DEFAULT TRUE,
                room_xp INT DEFAULT 0,
                room_level INT DEFAULT 1,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `); //ghazi added

        await pool.query(`
            CREATE TABLE IF NOT EXISTS room_admin_records (
                id SERIAL PRIMARY KEY,
                room_uid VARCHAR(60) NOT NULL,
                actor_id INT NULL,
                actor_name VARCHAR(120) DEFAULT 'Host',
                action TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `); //ghazi added

        await pool.query(`
            CREATE TABLE IF NOT EXISTS room_admin_permissions (
                id SERIAL PRIMARY KEY,
                room_uid VARCHAR(60) NOT NULL,
                user_id INT NOT NULL,
                can_mute BOOLEAN DEFAULT TRUE,
                can_kick BOOLEAN DEFAULT TRUE,
                can_lock_seat BOOLEAN DEFAULT TRUE,
                can_edit_announcement BOOLEAN DEFAULT FALSE,
                can_manage_theme BOOLEAN DEFAULT FALSE,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                UNIQUE (room_uid, user_id)
            )
        `); //ghazi added

        await pool.query(`
            CREATE TABLE IF NOT EXISTS user_room_intimacy (
                id SERIAL PRIMARY KEY,
                room_uid VARCHAR(60) NOT NULL,
                user_a INT NOT NULL,
                user_b INT NOT NULL,
                points INT DEFAULT 0,
                level INT DEFAULT 1,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                UNIQUE (room_uid, user_a, user_b)
            )
        `); //ghazi added

        await pool.query(`
            CREATE TABLE IF NOT EXISTS room_activities (
                id SERIAL PRIMARY KEY,
                room_uid VARCHAR(60) NULL,
                title VARCHAR(150) NOT NULL,
                scheduled_label VARCHAR(80) NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `); //ghazi added

        await pool.query(`
            CREATE TABLE IF NOT EXISTS room_activity_subscribers (
                activity_id INT NOT NULL REFERENCES room_activities(id) ON DELETE CASCADE,
                user_id INT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                PRIMARY KEY (activity_id, user_id)
            )
        `); //ghazi added

        console.log("Room extras tables ready"); //ghazi added
    } catch (err) { //ghazi added
        console.error("Error creating room extras tables:", err.message); //ghazi added
    } //ghazi added
})(); //ghazi added

const getRoomSettings = async (roomUid) => { //ghazi added
    await pool.query( //ghazi added
        `INSERT INTO room_settings (room_uid) VALUES ($1) ON CONFLICT (room_uid) DO NOTHING`, //ghazi added
        [roomUid] //ghazi added
    ); //ghazi added
    const res = await pool.query(`SELECT * FROM room_settings WHERE room_uid = $1`, [roomUid]); //ghazi added
    return res.rows[0]; //ghazi added
}; //ghazi added

const updateRoomSettings = async (roomUid, patch) => { //ghazi added
    await getRoomSettings(roomUid); //ghazi added
    const allowed = [ //ghazi added
        "cover_gradient", //ghazi added
        "announcement", //ghazi added
        "theme_id", //ghazi added
        "high_quality_sound", //ghazi added
        "apply_mic_rule", //ghazi added
        "enable_camera", //ghazi added
        "camera_apply_rule", //ghazi added
        "screen_recording_protection", //ghazi added
        "salute_auto_launch", //ghazi added
        "entry_policy", //ghazi added
        "mic_policy", //ghazi added
        "chat_policy", //ghazi added
        "lucky_bag_policy", //ghazi added
        "accept_room_link_invite" //ghazi added
    ]; //ghazi added
    const entries = Object.entries(patch || {}).filter(([k, v]) => allowed.includes(k) && v !== undefined); //ghazi added
    if (entries.length === 0) return getRoomSettings(roomUid); //ghazi added
    const sets = entries.map(([k], i) => `${k} = $${i + 2}`); //ghazi added
    const vals = entries.map(([, v]) => v); //ghazi added
    const res = await pool.query( //ghazi added
        `UPDATE room_settings SET ${sets.join(", ")}, updated_at = CURRENT_TIMESTAMP WHERE room_uid = $1 RETURNING *`, //ghazi added
        [roomUid, ...vals] //ghazi added
    ); //ghazi added
    return res.rows[0]; //ghazi added
}; //ghazi added

const addRoomXp = async (roomUid, xpDelta) => { //ghazi added
    await getRoomSettings(roomUid); //ghazi added
    const res = await pool.query( //ghazi added
        `UPDATE room_settings
         SET room_xp = room_xp + $2,
             room_level = GREATEST(1, FLOOR((room_xp + $2) / 500) + 1),
             updated_at = CURRENT_TIMESTAMP
         WHERE room_uid = $1
         RETURNING room_xp, room_level`, //ghazi added
        [roomUid, xpDelta] //ghazi added
    ); //ghazi added
    return res.rows[0]; //ghazi added
}; //ghazi added

const addAdminRecord = async (roomUid, actorId, actorName, action) => { //ghazi added
    const res = await pool.query( //ghazi added
        `INSERT INTO room_admin_records (room_uid, actor_id, actor_name, action)
         VALUES ($1, $2, $3, $4) RETURNING *`, //ghazi added
        [roomUid, actorId || null, actorName || "Host", action] //ghazi added
    ); //ghazi added
    return res.rows[0]; //ghazi added
}; //ghazi added

const getAdminRecords = async (roomUid) => { //ghazi added
    const res = await pool.query( //ghazi added
        `SELECT * FROM room_admin_records WHERE room_uid = $1 ORDER BY created_at DESC LIMIT 50`, //ghazi added
        [roomUid] //ghazi added
    ); //ghazi added
    return res.rows; //ghazi added
}; //ghazi added

const getAdminPermissions = async (roomUid) => { //ghazi added
    const res = await pool.query( //ghazi added
        `SELECT * FROM room_admin_permissions WHERE room_uid = $1 ORDER BY updated_at DESC`, //ghazi added
        [roomUid] //ghazi added
    ); //ghazi added
    return res.rows; //ghazi added
}; //ghazi added

const upsertAdminPermission = async (roomUid, userId, patch) => { //ghazi added
    const res = await pool.query( //ghazi added
        `INSERT INTO room_admin_permissions
         (room_uid, user_id, can_mute, can_kick, can_lock_seat, can_edit_announcement, can_manage_theme)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         ON CONFLICT (room_uid, user_id) DO UPDATE SET
           can_mute = COALESCE($3, room_admin_permissions.can_mute),
           can_kick = COALESCE($4, room_admin_permissions.can_kick),
           can_lock_seat = COALESCE($5, room_admin_permissions.can_lock_seat),
           can_edit_announcement = COALESCE($6, room_admin_permissions.can_edit_announcement),
           can_manage_theme = COALESCE($7, room_admin_permissions.can_manage_theme),
           updated_at = CURRENT_TIMESTAMP
         RETURNING *`, //ghazi added
        [ //ghazi added
            roomUid, //ghazi added
            userId, //ghazi added
            patch.can_mute ?? true, //ghazi added
            patch.can_kick ?? true, //ghazi added
            patch.can_lock_seat ?? true, //ghazi added
            patch.can_edit_announcement ?? false, //ghazi added
            patch.can_manage_theme ?? false //ghazi added
        ] //ghazi added
    ); //ghazi added
    return res.rows[0]; //ghazi added
}; //ghazi added

const getRoomActivities = async (userId) => { //ghazi added
    const res = await pool.query( //ghazi added
        `SELECT a.*,
                COUNT(s.user_id)::INT AS subscribers,
                BOOL_OR(s.user_id = $1) AS is_subscribed
         FROM room_activities a
         LEFT JOIN room_activity_subscribers s ON s.activity_id = a.id
         GROUP BY a.id
         ORDER BY a.created_at DESC
         LIMIT 20`, //ghazi added
        [userId || 0] //ghazi added
    ); //ghazi added
    return res.rows; //ghazi added
}; //ghazi added

const toggleActivitySubscribe = async (activityId, userId) => { //ghazi added
    const existing = await pool.query( //ghazi added
        `SELECT 1 FROM room_activity_subscribers WHERE activity_id = $1 AND user_id = $2`, //ghazi added
        [activityId, userId] //ghazi added
    ); //ghazi added
    if (existing.rows.length > 0) { //ghazi added
        await pool.query(`DELETE FROM room_activity_subscribers WHERE activity_id = $1 AND user_id = $2`, [activityId, userId]); //ghazi added
        return { subscribed: false }; //ghazi added
    } //ghazi added
    await pool.query(`INSERT INTO room_activity_subscribers (activity_id, user_id) VALUES ($1, $2)`, [activityId, userId]); //ghazi added
    return { subscribed: true }; //ghazi added
}; //ghazi added

module.exports = { //ghazi added
    getRoomSettings, //ghazi added
    updateRoomSettings, //ghazi added
    addRoomXp, //ghazi added
    addAdminRecord, //ghazi added
    getAdminRecords, //ghazi added
    getAdminPermissions, //ghazi added
    upsertAdminPermission, //ghazi added
    getRoomActivities, //ghazi added
    toggleActivitySubscribe //ghazi added
}; //ghazi added
