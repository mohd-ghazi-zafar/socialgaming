// const pool = require("../../config/connection");

// // =====================================================
// // CREATE FOLLOWS TABLE
// // =====================================================
// (async () => {
//     try {
//         await pool.query(`
//             CREATE TABLE IF NOT EXISTS follows (

//                 id SERIAL PRIMARY KEY,

//                 follower_id INT NOT NULL,          -- The user who follows
//                 following_id INT NOT NULL,         -- The user being followed

//                 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

//                 FOREIGN KEY (follower_id)
//                     REFERENCES users(id)
//                     ON DELETE CASCADE,

//                 FOREIGN KEY (following_id)
//                     REFERENCES users(id)
//                     ON DELETE CASCADE,

//                 UNIQUE (follower_id, following_id),

//                 CHECK (follower_id != following_id)   -- Prevent self follow
//             );
//         `);

//         console.log("Follows table ready");
//     } catch (err) {
//         console.error("Error creating follows table:", err.message);
//     }
// })();


// // =====================================================
// // 1. FOLLOW A USER
// // =====================================================
// const followUser = async (followerId, followingId) => {
//     try {
//         const result = await pool.query(
//             `
//             INSERT INTO follows (follower_id, following_id)
//             VALUES ($1, $2)
//             RETURNING *
//             `,
//             [followerId, followingId]
//         );

//         return result.rows[0];
//     } catch (err) {
//         throw err;
//     }
// };


// // =====================================================
// // 2. UNFOLLOW A USER
// // =====================================================
// const unfollowUser = async (followerId, followingId) => {
//     try {
//         const result = await pool.query(
//             `
//             DELETE FROM follows
//             WHERE follower_id = $1
//             AND following_id = $2
//             RETURNING *
//             `,
//             [followerId, followingId]
//         );

//         return result.rows[0] || null;
//     } catch (err) {
//         throw err;
//     }
// };


// // =====================================================
// // 3. CHECK IF ALREADY FOLLOWING
// // =====================================================
// const isFollowing = async (followerId, followingId) => {
//     try {
//         const result = await pool.query(
//             `
//             SELECT id FROM follows
//             WHERE follower_id = $1
//             AND following_id = $2
//             `,
//             [followerId, followingId]
//         );

//         return result.rows.length > 0;
//     } catch (err) {
//         throw err;
//     }
// };


// // =====================================================
// // 4. GET FOLLOWERS OF A USER
// // =====================================================
// const getFollowers = async (userId) => {
//     try {
//         const result = await pool.query(
//             `
//             SELECT
//                 u.id,
//                 u.unique_id,
//                 u.name,
//                 u.profile_path,
//                 u.role,
//                 f.created_at AS followed_at
//             FROM follows f
//             JOIN users u ON u.id = f.follower_id
//             WHERE f.following_id = $1
//             ORDER BY f.created_at DESC
//             `,
//             [userId]
//         );

//         return result.rows;
//     } catch (err) {
//         throw err;
//     }
// };


// // =====================================================
// // 5. GET FOLLOWING LIST OF A USER
// // =====================================================
// const getFollowing = async (userId) => {
//     try {
//         const result = await pool.query(
//             `
//             SELECT
//                 u.id,
//                 u.unique_id,
//                 u.name,
//                 u.profile_path,
//                 u.role,
//                 f.created_at AS followed_at
//             FROM follows f
//             JOIN users u ON u.id = f.following_id
//             WHERE f.follower_id = $1
//             ORDER BY f.created_at DESC
//             `,
//             [userId]
//         );

//         return result.rows;
//     } catch (err) {
//         throw err;
//     }
// };


// // =====================================================
// // 6. GET FOLLOWERS COUNT
// // =====================================================
// const getFollowersCount = async (userId) => {
//     try {
//         const result = await pool.query(
//             `
//             SELECT COUNT(*) AS count
//             FROM follows
//             WHERE following_id = $1
//             `,
//             [userId]
//         );

//         return parseInt(result.rows[0].count);
//     } catch (err) {
//         throw err;
//     }
// };


// // =====================================================
// // 7. GET FOLLOWING COUNT
// // =====================================================
// const getFollowingCount = async (userId) => {
//     try {
//         const result = await pool.query(
//             `
//             SELECT COUNT(*) AS count
//             FROM follows
//             WHERE follower_id = $1
//             `,
//             [userId]
//         );

//         return parseInt(result.rows[0].count);
//     } catch (err) {
//         throw err;
//     }
// };


// // =====================================================
// // 8. GET FOLLOW STATS (Followers + Following count together)
// // =====================================================
// const getFollowStats = async (userId) => {
//     try {
//         const followers = await getFollowersCount(userId);
//         const following = await getFollowingCount(userId);

//         return {
//             followers,
//             following
//         };
//     } catch (err) {
//         throw err;
//     }
// };


// module.exports = {
//     followUser,
//     unfollowUser,
//     isFollowing,
//     getFollowers,
//     getFollowing,
//     getFollowersCount,
//     getFollowingCount,
//     getFollowStats
// };


const pool = require("../../config/connection");

// =====================================================
// CREATE FOLLOW REQUESTS TABLE
// =====================================================
(async () => {
    try {
        await pool.query(`
            CREATE TABLE IF NOT EXISTS follow_requests (

                id SERIAL PRIMARY KEY,

                sender_id INT NOT NULL,           -- Who sent the request
                receiver_id INT NOT NULL,         -- Who received the request

                status VARCHAR(20) DEFAULT 'pending'
                    CHECK (status IN ('pending', 'accepted', 'rejected')),

                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

                FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE,
                FOREIGN KEY (receiver_id) REFERENCES users(id) ON DELETE CASCADE,

                UNIQUE (sender_id, receiver_id),
                CHECK (sender_id != receiver_id)
            );
        `);

        console.log("Follow Requests table ready");
    } catch (err) {
        console.error("Error creating follow_requests table:", err.message);
    }
})();


// =====================================================
// CREATE FOLLOWS TABLE (Only accepted follows)
// =====================================================
(async () => {
    try {
        await pool.query(`
            CREATE TABLE IF NOT EXISTS follows (

                id SERIAL PRIMARY KEY,

                follower_id INT NOT NULL,
                following_id INT NOT NULL,

                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

                FOREIGN KEY (follower_id) REFERENCES users(id) ON DELETE CASCADE,
                FOREIGN KEY (following_id) REFERENCES users(id) ON DELETE CASCADE,

                UNIQUE (follower_id, following_id),
                CHECK (follower_id != following_id)
            );
        `);

        console.log("Follows table ready");
    } catch (err) {
        console.error("Error creating follows table:", err.message);
    }
})();


// =====================================================
// 1. SEND FOLLOW REQUEST
// =====================================================
const sendFollowRequest = async (senderId, receiverId) => {
    try {
        const result = await pool.query(
            `
            INSERT INTO follow_requests (sender_id, receiver_id, status)
            VALUES ($1, $2, 'pending')
            RETURNING *
            `,
            [senderId, receiverId]
        );
        return result.rows[0];
    } catch (err) {
        throw err;
    }
};


// =====================================================
// 2. ACCEPT FOLLOW REQUEST
// =====================================================
const acceptFollowRequest = async (requestId, receiverId) => {
    try {
        // First check the request
        const request = await pool.query(
            `
            SELECT * FROM follow_requests
            WHERE id = $1 AND receiver_id = $2 AND status = 'pending'
            `,
            [requestId, receiverId]
        );

        if (request.rows.length === 0) {
            return null;
        }

        const { sender_id, receiver_id } = request.rows[0];

        // Update request status
        await pool.query(
            `
            UPDATE follow_requests
            SET status = 'accepted', updated_at = CURRENT_TIMESTAMP
            WHERE id = $1
            `,
            [requestId]
        );

        // Insert into follows table
        const follow = await pool.query(
            `
            INSERT INTO follows (follower_id, following_id)
            VALUES ($1, $2)
            RETURNING *
            `,
            [sender_id, receiver_id]
        );

        return follow.rows[0];
    } catch (err) {
        throw err;
    }
};


// =====================================================
// 3. REJECT FOLLOW REQUEST
// =====================================================
// const rejectFollowRequest = async (requestId, receiverId) => {
//     try {
//         const result = await pool.query(
//             `
//             UPDATE follow_requests
//             SET status = 'rejected', updated_at = CURRENT_TIMESTAMP
//             WHERE id = $1 AND receiver_id = $2 AND status = 'pending'
//             RETURNING *
//             `,
//             [requestId, receiverId]
//         );

//         return result.rows[0] || null;
//     } catch (err) {
//         throw err;
//     }
// };

const rejectFollowRequest = async (requestId, receiverId) => {
    const result = await pool.query(
        `
        DELETE FROM follow_requests
        WHERE id = $1 AND receiver_id = $2 AND status = 'pending'
        RETURNING *
        `,
        [requestId, receiverId]
    );
    return result.rows[0] || null;
};


// =====================================================
// 4. UNFOLLOW USER
// =====================================================
const unfollowUser = async (followerId, followingId) => {
    try {
        const result = await pool.query(
            `
            DELETE FROM follows
            WHERE follower_id = $1 AND following_id = $2
            RETURNING *
            `,
            [followerId, followingId]
        );
        return result.rows[0] || null;
    } catch (err) {
        throw err;
    }
};


// // =====================================================
// // 5. GET PENDING FOLLOW REQUESTS (Received)
// // =====================================================
// const getPendingRequests = async (userId) => {
//     try {
//         const result = await pool.query(
//             `
//             SELECT 
//                 fr.id AS request_id,
//                 fr.created_at,
//                 u.id,
//                 u.unique_id,
//                 u.name,
//                 u.profile_path
//             FROM follow_requests fr
//             JOIN users u ON u.id = fr.sender_id
//             WHERE fr.receiver_id = $1 AND fr.status = 'pending'
//             ORDER BY fr.created_at DESC
//             `,
//             [userId]
//         );
//         return result.rows;
//     } catch (err) {
//         throw err;
//     }
// };

// =====================================================
// 5. GET PENDING FOLLOW REQUESTS (Received)
// =====================================================
const getPendingRequests = async (userId) => {
    try {
        const result = await pool.query(
            `
            SELECT 
                fr.id AS request_id,
                fr.created_at,
                u.id,
                u.name,
                u.profile_image
            FROM follow_requests fr
            JOIN users u ON u.id = fr.sender_id
            WHERE fr.receiver_id = $1 AND fr.status = 'pending'
            ORDER BY fr.created_at DESC
            `,
            [userId]
        );
        return result.rows;
    } catch (err) {
        throw err;
    }
};


// =====================================================
// 6. CHECK REQUEST STATUS
// =====================================================
const getRequestStatus = async (senderId, receiverId) => {
    try {
        const result = await pool.query(
            `
            SELECT status FROM follow_requests
            WHERE sender_id = $1 AND receiver_id = $2
            `,
            [senderId, receiverId]
        );
        return result.rows[0]?.status || null;
    } catch (err) {
        throw err;
    }
};


// =====================================================
// 7. CHECK IF ALREADY FOLLOWING
// =====================================================
const isFollowing = async (followerId, followingId) => {
    try {
        const result = await pool.query(
            `
            SELECT id FROM follows
            WHERE follower_id = $1 AND following_id = $2
            `,
            [followerId, followingId]
        );
        return result.rows.length > 0;
    } catch (err) {
        throw err;
    }
};


// // =====================================================
// // 8. GET FOLLOWERS
// // =====================================================
// const getFollowers = async (userId) => {
//     try {
//         const result = await pool.query(
//             `
//             SELECT 
//                 u.id, u.unique_id, u.name, u.profile_path,
//                 f.created_at AS followed_at
//             FROM follows f
//             JOIN users u ON u.id = f.follower_id
//             WHERE f.following_id = $1
//             ORDER BY f.created_at DESC
//             `,
//             [userId]
//         );
//         return result.rows;
//     } catch (err) {
//         throw err;
//     }
// };


// // =====================================================
// // 9. GET FOLLOWING
// // =====================================================
// const getFollowing = async (userId) => {
//     try {
//         const result = await pool.query(
//             `
//             SELECT 
//                 u.id, u.unique_id, u.name, u.profile_path,
//                 f.created_at AS followed_at
//             FROM follows f
//             JOIN users u ON u.id = f.following_id
//             WHERE f.follower_id = $1
//             ORDER BY f.created_at DESC
//             `,
//             [userId]
//         );
//         return result.rows;
//     } catch (err) {
//         throw err;
//     }
// };

// =====================================================
// 8. GET FOLLOWERS
// =====================================================
const getFollowers = async (userId) => {
    try {
        const result = await pool.query(
            `
            SELECT 
                u.id, u.name, u.profile_image,
                f.created_at AS followed_at
            FROM follows f
            JOIN users u ON u.id = f.follower_id
            WHERE f.following_id = $1
            ORDER BY f.created_at DESC
            `,
            [userId]
        );
        return result.rows;
    } catch (err) {
        throw err;
    }
};

// =====================================================
// 9. GET FOLLOWING
// =====================================================
const getFollowing = async (userId) => {
    try {
        const result = await pool.query(
            `
            SELECT 
                u.id, u.name, u.profile_image,
                f.created_at AS followed_at
            FROM follows f
            JOIN users u ON u.id = f.following_id
            WHERE f.follower_id = $1
            ORDER BY f.created_at DESC
            `,
            [userId]
        );
        return result.rows;
    } catch (err) {
        throw err;
    }
};


// =====================================================
// 10. GET FOLLOWERS COUNT
// =====================================================
const getFollowersCount = async (userId) => {
    try {
        const result = await pool.query(
            `SELECT COUNT(*) AS count FROM follows WHERE following_id = $1`,
            [userId]
        );
        return parseInt(result.rows[0].count);
    } catch (err) {
        throw err;
    }
};


// =====================================================
// 11. GET FOLLOWING COUNT
// =====================================================
const getFollowingCount = async (userId) => {
    try {
        const result = await pool.query(
            `SELECT COUNT(*) AS count FROM follows WHERE follower_id = $1`,
            [userId]
        );
        return parseInt(result.rows[0].count);
    } catch (err) {
        throw err;
    }
};


// =====================================================
// 12. GET FOLLOW STATS
// =====================================================
const getFollowStats = async (userId) => {
    try {
        const followers = await getFollowersCount(userId);
        const following = await getFollowingCount(userId);
        return { followers, following };
    } catch (err) {
        throw err;
    }
};


module.exports = {
    sendFollowRequest,
    acceptFollowRequest,
    rejectFollowRequest,
    unfollowUser,
    getPendingRequests,
    getRequestStatus,
    isFollowing,
    getFollowers,
    getFollowing,
    getFollowersCount,
    getFollowingCount,
    getFollowStats
};