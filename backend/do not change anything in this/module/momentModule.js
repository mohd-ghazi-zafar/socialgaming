// module/momentModule.js
const pool = require("../config/connection");

// =====================================================
// CREATE MOMENTS & MOMENT REACTIONS TABLES
// =====================================================
(async () => {
    try {
        await pool.query(`
            CREATE TABLE IF NOT EXISTS moments (
                id SERIAL PRIMARY KEY,
                user_id INT NOT NULL,
                caption TEXT,
                image_url TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

                FOREIGN KEY (user_id)
                    REFERENCES users(id)
                    ON DELETE CASCADE
            );
        `);

        await pool.query(`
            CREATE TABLE IF NOT EXISTS moment_reactions (
                id SERIAL PRIMARY KEY,
                moment_id INT NOT NULL,
                user_id INT NOT NULL,
                reaction_type VARCHAR(20) NOT NULL
                    CHECK (reaction_type IN ('like', 'love', 'haha', 'wow', 'fire', 'sad')),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

                FOREIGN KEY (moment_id)
                    REFERENCES moments(id)
                    ON DELETE CASCADE,

                FOREIGN KEY (user_id)
                    REFERENCES users(id)
                    ON DELETE CASCADE,

                UNIQUE (moment_id, user_id)
            );
        `);

        console.log("Moments and moment_reactions tables ready");
    } catch (err) {
        console.error("Error creating moments tables:", err.message);
    }
})();

// =====================================================
// 1. CREATE A MOMENT
// =====================================================
const createMoment = async (userId, caption, imageUrl) => {
    try {
        const result = await pool.query(
            `
            INSERT INTO moments (user_id, caption, image_url)
            VALUES ($1, $2, $3)
            RETURNING *
            `,
            [userId, caption || null, imageUrl]
        );

        return result.rows[0];
    } catch (err) {
        throw err;
    }
};

// =====================================================
// 2. GET ALL MOMENTS FEED (WITH REACTIONS & USER INFO)
// =====================================================
const getAllMoments = async (currentUserId, limit = 20, offset = 0) => {
    try {
        const result = await pool.query(
            `
            SELECT
                m.id,
                m.caption,
                m.image_url,
                m.created_at,
                u.id AS user_id,
                u.user_uid,
                u.name AS user_name,
                u.profile_image AS user_profile_image,
                (
                    SELECT COUNT(*)::INT
                    FROM moment_reactions mr
                    WHERE mr.moment_id = m.id
                ) AS total_reactions,
                (
                    SELECT COALESCE(
                        json_object_agg(reaction_type, cnt),
                        '{}'::json
                    )
                    FROM (
                        SELECT reaction_type, COUNT(*)::INT AS cnt
                        FROM moment_reactions
                        WHERE moment_id = m.id
                        GROUP BY reaction_type
                    ) sub
                ) AS reaction_breakdown,
                (
                    SELECT mr.reaction_type
                    FROM moment_reactions mr
                    WHERE mr.moment_id = m.id AND mr.user_id = $1
                    LIMIT 1
                ) AS my_reaction
            FROM moments m
            JOIN users u ON u.id = m.user_id
            ORDER BY m.created_at DESC
            LIMIT $2 OFFSET $3
            `,
            [currentUserId, limit, offset]
        );

        return result.rows;
    } catch (err) {
        throw err;
    }
};

// =====================================================
// 3. GET MOMENTS OF A SPECIFIC USER
// =====================================================
const getUserMoments = async (targetUserId, currentUserId) => {
    try {
        const result = await pool.query(
            `
            SELECT
                m.id,
                m.caption,
                m.image_url,
                m.created_at,
                (
                    SELECT COUNT(*)::INT
                    FROM moment_reactions mr
                    WHERE mr.moment_id = m.id
                ) AS total_reactions,
                (
                    SELECT mr.reaction_type
                    FROM moment_reactions mr
                    WHERE mr.moment_id = m.id AND mr.user_id = $2
                    LIMIT 1
                ) AS my_reaction
            FROM moments m
            WHERE m.user_id = $1
            ORDER BY m.created_at DESC
            `,
            [targetUserId, currentUserId]
        );

        return result.rows;
    } catch (err) {
        throw err;
    }
};

// =====================================================
// 4. GET SINGLE MOMENT BY ID
// =====================================================
const getMomentById = async (momentId, currentUserId) => {
    try {
        const result = await pool.query(
            `
            SELECT
                m.id,
                m.caption,
                m.image_url,
                m.created_at,
                u.id AS user_id,
                u.user_uid,
                u.name AS user_name,
                u.profile_image AS user_profile_image,
                (
                    SELECT COUNT(*)::INT
                    FROM moment_reactions mr
                    WHERE mr.moment_id = m.id
                ) AS total_reactions,
                (
                    SELECT mr.reaction_type
                    FROM moment_reactions mr
                    WHERE mr.moment_id = m.id AND mr.user_id = $2
                    LIMIT 1
                ) AS my_reaction
            FROM moments m
            JOIN users u ON u.id = m.user_id
            WHERE m.id = $1
            LIMIT 1
            `,
            [momentId, currentUserId]
        );

        return result.rows[0] || null;
    } catch (err) {
        throw err;
    }
};

// =====================================================
// 5. TOGGLE / SWITCH REACTION ON A MOMENT
// =====================================================
const toggleMomentReaction = async (momentId, userId, reactionType) => {
    try {
        const existing = await pool.query(
            `
            SELECT id, reaction_type
            FROM moment_reactions
            WHERE moment_id = $1 AND user_id = $2
            `,
            [momentId, userId]
        );

        // Same reaction clicked again -> remove reaction
        if (existing.rows[0] && existing.rows[0].reaction_type === reactionType) {
            await pool.query(
                `DELETE FROM moment_reactions WHERE id = $1`,
                [existing.rows[0].id]
            );
            return { action: "removed", reaction_type: null };
        }

        // Add new reaction or update to new reaction type
        const result = await pool.query(
            `
            INSERT INTO moment_reactions (moment_id, user_id, reaction_type)
            VALUES ($1, $2, $3)
            ON CONFLICT (moment_id, user_id)
            DO UPDATE SET reaction_type = EXCLUDED.reaction_type, created_at = CURRENT_TIMESTAMP
            RETURNING *
            `,
            [momentId, userId, reactionType]
        );

        return {
            action: existing.rows[0] ? "updated" : "added",
            reaction: result.rows[0]
        };
    } catch (err) {
        throw err;
    }
};

// =====================================================
// 6. GET ALL REACTIONS ON A MOMENT (WITH USER DETAILS)
// =====================================================
const getMomentReactions = async (momentId) => {
    try {
        const result = await pool.query(
            `
            SELECT
                mr.id,
                mr.reaction_type,
                mr.created_at,
                u.id AS user_id,
                u.user_uid,
                u.name,
                u.profile_image
            FROM moment_reactions mr
            JOIN users u ON u.id = mr.user_id
            WHERE mr.moment_id = $1
            ORDER BY mr.created_at DESC
            `,
            [momentId]
        );

        return result.rows;
    } catch (err) {
        throw err;
    }
};

// =====================================================
// 7. DELETE A MOMENT (OWNER OR ADMIN)
// =====================================================
const deleteMoment = async (momentId, userId, isAdmin = false) => {
    try {
        const query = isAdmin
            ? `DELETE FROM moments WHERE id = $1 RETURNING *`
            : `DELETE FROM moments WHERE id = $1 AND user_id = $2 RETURNING *`;

        const params = isAdmin ? [momentId] : [momentId, userId];
        const result = await pool.query(query, params);

        return result.rows[0] || null;
    } catch (err) {
        throw err;
    }
};

module.exports = {
    createMoment,
    getAllMoments,
    getUserMoments,
    getMomentById,
    toggleMomentReaction,
    getMomentReactions,
    deleteMoment
};