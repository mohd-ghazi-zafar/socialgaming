// // module/momentModule.js
// const pool = require("../config/connection");

// // =====================================================
// // CREATE MOMENTS & MOMENT REACTIONS TABLES
// // =====================================================
// (async () => {
//     try {
//         await pool.query(`
//             CREATE TABLE IF NOT EXISTS moments (
//                 id SERIAL PRIMARY KEY,
//                 user_id INT NOT NULL,
//                 caption TEXT,
//                 image_url TEXT NOT NULL,
//                 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
//                 updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

//                 FOREIGN KEY (user_id)
//                     REFERENCES users(id)
//                     ON DELETE CASCADE
//             );
//         `);

//         await pool.query(`
//             CREATE TABLE IF NOT EXISTS moment_reactions (
//                 id SERIAL PRIMARY KEY,
//                 moment_id INT NOT NULL,
//                 user_id INT NOT NULL,
//                 reaction_type VARCHAR(20) NOT NULL
//                     CHECK (reaction_type IN ('like', 'love', 'haha', 'wow', 'fire', 'sad')),
//                 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

//                 FOREIGN KEY (moment_id)
//                     REFERENCES moments(id)
//                     ON DELETE CASCADE,

//                 FOREIGN KEY (user_id)
//                     REFERENCES users(id)
//                     ON DELETE CASCADE,

//                 UNIQUE (moment_id, user_id)
//             );
//         `);

//         console.log("Moments and moment_reactions tables ready");
//     } catch (err) {
//         console.error("Error creating moments tables:", err.message);
//     }
// })();

// // =====================================================
// // 1. CREATE A MOMENT
// // =====================================================
// const createMoment = async (userId, caption, imageUrl) => {
//     try {
//         const result = await pool.query(
//             `
//             INSERT INTO moments (user_id, caption, image_url)
//             VALUES ($1, $2, $3)
//             RETURNING *
//             `,
//             [userId, caption || null, imageUrl]
//         );

//         return result.rows[0];
//     } catch (err) {
//         throw err;
//     }
// };

// // =====================================================
// // 2. GET ALL MOMENTS FEED (WITH REACTIONS & USER INFO)
// // =====================================================
// const getAllMoments = async (currentUserId, limit = 20, offset = 0) => {
//     try {
//         const result = await pool.query(
//             `
//             SELECT
//                 m.id,
//                 m.caption,
//                 m.image_url,
//                 m.created_at,
//                 u.id AS user_id,
//                 u.user_uid,
//                 u.name AS user_name,
//                 u.profile_image AS user_profile_image,
//                 (
//                     SELECT COUNT(*)::INT
//                     FROM moment_reactions mr
//                     WHERE mr.moment_id = m.id
//                 ) AS total_reactions,
//                 (
//                     SELECT COALESCE(
//                         json_object_agg(reaction_type, cnt),
//                         '{}'::json
//                     )
//                     FROM (
//                         SELECT reaction_type, COUNT(*)::INT AS cnt
//                         FROM moment_reactions
//                         WHERE moment_id = m.id
//                         GROUP BY reaction_type
//                     ) sub
//                 ) AS reaction_breakdown,
//                 (
//                     SELECT mr.reaction_type
//                     FROM moment_reactions mr
//                     WHERE mr.moment_id = m.id AND mr.user_id = $1
//                     LIMIT 1
//                 ) AS my_reaction
//             FROM moments m
//             JOIN users u ON u.id = m.user_id
//             ORDER BY m.created_at DESC
//             LIMIT $2 OFFSET $3
//             `,
//             [currentUserId, limit, offset]
//         );

//         return result.rows;
//     } catch (err) {
//         throw err;
//     }
// };

// // =====================================================
// // 3. GET MOMENTS OF A SPECIFIC USER
// // =====================================================
// const getUserMoments = async (targetUserId, currentUserId) => {
//     try {
//         const result = await pool.query(
//             `
//             SELECT
//                 m.id,
//                 m.caption,
//                 m.image_url,
//                 m.created_at,
//                 (
//                     SELECT COUNT(*)::INT
//                     FROM moment_reactions mr
//                     WHERE mr.moment_id = m.id
//                 ) AS total_reactions,
//                 (
//                     SELECT mr.reaction_type
//                     FROM moment_reactions mr
//                     WHERE mr.moment_id = m.id AND mr.user_id = $2
//                     LIMIT 1
//                 ) AS my_reaction
//             FROM moments m
//             WHERE m.user_id = $1
//             ORDER BY m.created_at DESC
//             `,
//             [targetUserId, currentUserId]
//         );

//         return result.rows;
//     } catch (err) {
//         throw err;
//     }
// };

// // =====================================================
// // 4. GET SINGLE MOMENT BY ID
// // =====================================================
// const getMomentById = async (momentId, currentUserId) => {
//     try {
//         const result = await pool.query(
//             `
//             SELECT
//                 m.id,
//                 m.caption,
//                 m.image_url,
//                 m.created_at,
//                 u.id AS user_id,
//                 u.user_uid,
//                 u.name AS user_name,
//                 u.profile_image AS user_profile_image,
//                 (
//                     SELECT COUNT(*)::INT
//                     FROM moment_reactions mr
//                     WHERE mr.moment_id = m.id
//                 ) AS total_reactions,
//                 (
//                     SELECT mr.reaction_type
//                     FROM moment_reactions mr
//                     WHERE mr.moment_id = m.id AND mr.user_id = $2
//                     LIMIT 1
//                 ) AS my_reaction
//             FROM moments m
//             JOIN users u ON u.id = m.user_id
//             WHERE m.id = $1
//             LIMIT 1
//             `,
//             [momentId, currentUserId]
//         );

//         return result.rows[0] || null;
//     } catch (err) {
//         throw err;
//     }
// };

// // =====================================================
// // 5. TOGGLE / SWITCH REACTION ON A MOMENT
// // =====================================================
// const toggleMomentReaction = async (momentId, userId, reactionType) => {
//     try {
//         const existing = await pool.query(
//             `
//             SELECT id, reaction_type
//             FROM moment_reactions
//             WHERE moment_id = $1 AND user_id = $2
//             `,
//             [momentId, userId]
//         );

//         // Same reaction clicked again -> remove reaction
//         if (existing.rows[0] && existing.rows[0].reaction_type === reactionType) {
//             await pool.query(
//                 `DELETE FROM moment_reactions WHERE id = $1`,
//                 [existing.rows[0].id]
//             );
//             return { action: "removed", reaction_type: null };
//         }

//         // Add new reaction or update to new reaction type
//         const result = await pool.query(
//             `
//             INSERT INTO moment_reactions (moment_id, user_id, reaction_type)
//             VALUES ($1, $2, $3)
//             ON CONFLICT (moment_id, user_id)
//             DO UPDATE SET reaction_type = EXCLUDED.reaction_type, created_at = CURRENT_TIMESTAMP
//             RETURNING *
//             `,
//             [momentId, userId, reactionType]
//         );

//         return {
//             action: existing.rows[0] ? "updated" : "added",
//             reaction: result.rows[0]
//         };
//     } catch (err) {
//         throw err;
//     }
// };

// // =====================================================
// // 6. GET ALL REACTIONS ON A MOMENT (WITH USER DETAILS)
// // =====================================================
// const getMomentReactions = async (momentId) => {
//     try {
//         const result = await pool.query(
//             `
//             SELECT
//                 mr.id,
//                 mr.reaction_type,
//                 mr.created_at,
//                 u.id AS user_id,
//                 u.user_uid,
//                 u.name,
//                 u.profile_image
//             FROM moment_reactions mr
//             JOIN users u ON u.id = mr.user_id
//             WHERE mr.moment_id = $1
//             ORDER BY mr.created_at DESC
//             `,
//             [momentId]
//         );

//         return result.rows;
//     } catch (err) {
//         throw err;
//     }
// };

// // =====================================================
// // 7. DELETE A MOMENT (OWNER OR ADMIN)
// // =====================================================
// const deleteMoment = async (momentId, userId, isAdmin = false) => {
//     try {
//         const query = isAdmin
//             ? `DELETE FROM moments WHERE id = $1 RETURNING *`
//             : `DELETE FROM moments WHERE id = $1 AND user_id = $2 RETURNING *`;

//         const params = isAdmin ? [momentId] : [momentId, userId];
//         const result = await pool.query(query, params);

//         return result.rows[0] || null;
//     } catch (err) {
//         throw err;
//     }
// };

// module.exports = {
//     createMoment,
//     getAllMoments,
//     getUserMoments,
//     getMomentById,
//     toggleMomentReaction,
//     getMomentReactions,
//     deleteMoment
// };

// module/momentModule.js
const pool = require("../config/connection");

// =====================================================
// CREATE MOMENTS, REACTIONS & COMMENTS TABLES
// =====================================================
(async () => {
    try {
        await pool.query(`
            CREATE TABLE IF NOT EXISTS moments (
                id SERIAL PRIMARY KEY,
                user_id INT NOT NULL,
                caption TEXT,
                image_urls TEXT[] NOT NULL DEFAULT '{}',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

                FOREIGN KEY (user_id)
                    REFERENCES users(id)
                    ON DELETE CASCADE
            );
        `);

        // Safe migration if your table already existed with single image_url
        await pool.query(`
            ALTER TABLE moments
            ADD COLUMN IF NOT EXISTS image_urls TEXT[] DEFAULT '{}';
        `);
        await pool.query(`
            DO $$
            BEGIN
                IF EXISTS (
                    SELECT 1 FROM information_schema.columns
                    WHERE table_name = 'moments' AND column_name = 'image_url'
                ) THEN
                    ALTER TABLE moments ALTER COLUMN image_url DROP NOT NULL;
                    UPDATE moments
                    SET image_urls = ARRAY[image_url]
                    WHERE image_url IS NOT NULL AND (image_urls IS NULL OR array_length(image_urls, 1) IS NULL);
                END IF;
            END $$;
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

        await pool.query(`
            CREATE TABLE IF NOT EXISTS moment_comments (
                id SERIAL PRIMARY KEY,
                moment_id INT NOT NULL,
                user_id INT NOT NULL,
                comment TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

                FOREIGN KEY (moment_id)
                    REFERENCES moments(id)
                    ON DELETE CASCADE,

                FOREIGN KEY (user_id)
                    REFERENCES users(id)
                    ON DELETE CASCADE
            );
        `);

        console.log("Moments, moment_reactions, and moment_comments tables ready");
    } catch (err) {
        console.error("Error creating moments tables:", err.message);
    }
})();

// =====================================================
// 1. CREATE A MOMENT (MULTIPLE IMAGES)
// =====================================================
const createMoment = async (userId, caption, imageUrls = []) => {
    try {
        // Normalize to array in case a single string is passed
        const images = Array.isArray(imageUrls)
            ? imageUrls
            : imageUrls
                ? [imageUrls]
                : [];

        const result = await pool.query(
            `
            INSERT INTO moments (user_id, caption, image_urls)
            VALUES ($1, $2, $3)
            RETURNING *
            `,
            [userId, caption || null, images]
        );

        return result.rows[0];
    } catch (err) {
        throw err;
    }
};

// =====================================================
// 2. GET ALL MOMENTS FEED (WITH REACTIONS, COMMENTS COUNT & USER INFO)
// =====================================================
const getAllMoments = async (currentUserId, limit = 20, offset = 0) => {
    try {
        const result = await pool.query(
            `
            SELECT
                m.id,
                m.caption,
                m.image_urls,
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
                    SELECT COUNT(*)::INT
                    FROM moment_comments mc
                    WHERE mc.moment_id = m.id
                ) AS total_comments,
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
                m.image_urls,
                m.created_at,
                (
                    SELECT COUNT(*)::INT
                    FROM moment_reactions mr
                    WHERE mr.moment_id = m.id
                ) AS total_reactions,
                (
                    SELECT COUNT(*)::INT
                    FROM moment_comments mc
                    WHERE mc.moment_id = m.id
                ) AS total_comments,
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
                m.image_urls,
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
                    SELECT COUNT(*)::INT
                    FROM moment_comments mc
                    WHERE mc.moment_id = m.id
                ) AS total_comments,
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
// 7. ADD A COMMENT ON A MOMENT
// =====================================================
const addMomentComment = async (momentId, userId, comment) => {
    try {
        const result = await pool.query(
            `
            INSERT INTO moment_comments (moment_id, user_id, comment)
            VALUES ($1, $2, $3)
            RETURNING *
            `,
            [momentId, userId, comment.trim()]
        );

        return result.rows[0];
    } catch (err) {
        throw err;
    }
};

// =====================================================
// 8. GET ALL COMMENTS ON A MOMENT (WITH USER DETAILS)
// =====================================================
const getMomentComments = async (momentId, limit = 50, offset = 0) => {
    try {
        const result = await pool.query(
            `
            SELECT
                mc.id,
                mc.moment_id,
                mc.comment,
                mc.created_at,
                mc.updated_at,
                u.id AS user_id,
                u.user_uid,
                u.name AS user_name,
                u.profile_image AS user_profile_image
            FROM moment_comments mc
            JOIN users u ON u.id = mc.user_id
            WHERE mc.moment_id = $1
            ORDER BY mc.created_at ASC
            LIMIT $2 OFFSET $3
            `,
            [momentId, limit, offset]
        );

        return result.rows;
    } catch (err) {
        throw err;
    }
};

// =====================================================
// 9. DELETE A COMMENT (OWNER OR ADMIN)
// =====================================================
const deleteMomentComment = async (commentId, userId, isAdmin = false) => {
    try {
        const query = isAdmin
            ? `DELETE FROM moment_comments WHERE id = $1 RETURNING *`
            : `DELETE FROM moment_comments WHERE id = $1 AND user_id = $2 RETURNING *`;

        const params = isAdmin ? [commentId] : [commentId, userId];
        const result = await pool.query(query, params);

        return result.rows[0] || null;
    } catch (err) {
        throw err;
    }
};

// =====================================================
// 10. DELETE A MOMENT (OWNER OR ADMIN)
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
    addMomentComment,
    getMomentComments,
    deleteMomentComment,
    deleteMoment
};