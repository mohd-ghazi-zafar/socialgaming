const pool = require("../../config/connection");

// =====================================================
// CREATE BLOCKS TABLE
// =====================================================
(async () => {
    try {
        await pool.query(`
            CREATE TABLE IF NOT EXISTS blocks (

                id SERIAL PRIMARY KEY,

                blocker_id INT NOT NULL,        -- The user who blocked
                blocked_id INT NOT NULL,        -- The user who is blocked

                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

                FOREIGN KEY (blocker_id)
                    REFERENCES users(id)
                    ON DELETE CASCADE,

                FOREIGN KEY (blocked_id)
                    REFERENCES users(id)
                    ON DELETE CASCADE,

                UNIQUE (blocker_id, blocked_id),

                CHECK (blocker_id != blocked_id)   -- Prevent self block
            );
        `);

        console.log("Blocks table ready");
    } catch (err) {
        console.error("Error creating blocks table:", err.message);
    }
})();


// =====================================================
// 1. BLOCK A USER
// =====================================================
const blockUser = async (blockerId, blockedId) => {
    try {
        const result = await pool.query(
            `
            INSERT INTO blocks (blocker_id, blocked_id)
            VALUES ($1, $2)
            RETURNING *
            `,
            [blockerId, blockedId]
        );

        return result.rows[0];
    } catch (err) {
        throw err;
    }
};


// =====================================================
// 2. UNBLOCK A USER
// =====================================================
const unblockUser = async (blockerId, blockedId) => {
    try {
        const result = await pool.query(
            `
            DELETE FROM blocks
            WHERE blocker_id = $1
            AND blocked_id = $2
            RETURNING *
            `,
            [blockerId, blockedId]
        );

        return result.rows[0] || null;
    } catch (err) {
        throw err;
    }
};


// =====================================================
// 3. CHECK IF USER IS BLOCKED
// =====================================================
const isBlocked = async (blockerId, blockedId) => {
    try {
        const result = await pool.query(
            `
            SELECT id FROM blocks
            WHERE blocker_id = $1
            AND blocked_id = $2
            `,
            [blockerId, blockedId]
        );

        return result.rows.length > 0;
    } catch (err) {
        throw err;
    }
};


// =====================================================
// 4. GET LIST OF BLOCKED USERS
// =====================================================
const getBlockedUsers = async (blockerId) => {
    try {
        const result = await pool.query(
            `
            SELECT
                u.id,
                u.unique_id,
                u.name,
                u.profile_path,
                b.created_at AS blocked_at
            FROM blocks b
            JOIN users u ON u.id = b.blocked_id
            WHERE b.blocker_id = $1
            ORDER BY b.created_at DESC
            `,
            [blockerId]
        );

        return result.rows;
    } catch (err) {
        throw err;
    }
};


// =====================================================
// 5. GET BLOCKED COUNT
// =====================================================
const getBlockedCount = async (blockerId) => {
    try {
        const result = await pool.query(
            `
            SELECT COUNT(*) AS count
            FROM blocks
            WHERE blocker_id = $1
            `,
            [blockerId]
        );

        return parseInt(result.rows[0].count);
    } catch (err) {
        throw err;
    }
};


module.exports = {
    blockUser,
    unblockUser,
    isBlocked,
    getBlockedUsers,
    getBlockedCount
};