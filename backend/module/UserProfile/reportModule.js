const pool = require("../../config/connection");

// =====================================================
// CREATE REPORTS TABLE
// =====================================================
(async () => {
    try {
        await pool.query(`
            CREATE TABLE IF NOT EXISTS reports (

                id SERIAL PRIMARY KEY,

                reporter_id INT NOT NULL,          -- The user who submits the report
                reported_user_id INT NOT NULL,     -- The user being reported

                reason VARCHAR(100) NOT NULL,      -- e.g., spam, harassment, fake_profile, inappropriate
                description TEXT,                  -- Optional extra details from reporter

                status VARCHAR(20) DEFAULT 'pending', -- pending, reviewed, resolved, dismissed
                is_banned BOOLEAN DEFAULT FALSE,      -- Whether the reported user is banned

                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

                FOREIGN KEY (reporter_id)
                    REFERENCES users(id)
                    ON DELETE CASCADE,

                FOREIGN KEY (reported_user_id)
                    REFERENCES users(id)
                    ON DELETE CASCADE,

                CHECK (reporter_id != reported_user_id) -- Prevent self-report
            );
        `);

        // Ensure is_banned column exists if table was already created earlier
        await pool.query(`
            ALTER TABLE reports
            ADD COLUMN IF NOT EXISTS is_banned BOOLEAN DEFAULT FALSE;
        `);

        console.log("Reports table ready");
    } catch (err) {
        console.error("Error creating reports table:", err.message);
    }
})();


// =====================================================
// 1. SUBMIT A REPORT
// =====================================================
const createReport = async (reporterId, reportedUserId, reason, description = null) => {
    try {
        const result = await pool.query(
            `
            INSERT INTO reports (reporter_id, reported_user_id, reason, description)
            VALUES ($1, $2, $3, $4)
            RETURNING *
            `,
            [reporterId, reportedUserId, reason, description]
        );

        return result.rows[0];
    } catch (err) {
        throw err;
    }
};


// =====================================================
// 2. CHECK IF PENDING REPORT ALREADY EXISTS
// =====================================================
const hasPendingReport = async (reporterId, reportedUserId) => {
    try {
        const result = await pool.query(
            `
            SELECT id FROM reports
            WHERE reporter_id = $1
            AND reported_user_id = $2
            AND status = 'pending'
            `,
            [reporterId, reportedUserId]
        );

        return result.rows.length > 0;
    } catch (err) {
        throw err;
    }
};


// // =====================================================
// // 3. GET REPORTS SUBMITTED BY A USER
// // =====================================================
// const getMyReports = async (reporterId) => {
//     try {
//         const result = await pool.query(
//             `
//             SELECT
//                 r.id,
//                 r.reason,
//                 r.description,
//                 r.status,
//                 r.is_banned,
//                 r.created_at,
//                 u.id AS reported_user_id,
//                 u.unique_id AS reported_unique_id,
//                 u.name AS reported_user_name,
//                 u.profile_path AS reported_user_profile,
//                 (
//                     SELECT COUNT(*)::INT
//                     FROM reports r2
//                     WHERE r2.reported_user_id = r.reported_user_id
//                 ) AS total_reports_against_user
//             FROM reports r
//             JOIN users u ON u.id = r.reported_user_id
//             WHERE r.reporter_id = $1
//             ORDER BY r.created_at DESC
//             `,
//             [reporterId]
//         );

//         return result.rows;
//     } catch (err) {
//         throw err;
//     }
// };


// // =====================================================
// // 4. GET ALL REPORTS (ADMIN) - INCLUDES REPORT COUNT & BAN STATUS
// // =====================================================
// const getAllReports = async (status = null) => {
//     try {
//         let query = `
//             SELECT
//                 r.id,
//                 r.reason,
//                 r.description,
//                 r.status,
//                 r.is_banned,
//                 r.created_at,
//                 r.updated_at,
//                 reporter.id AS reporter_id,
//                 reporter.unique_id AS reporter_unique_id,
//                 reporter.name AS reporter_name,
//                 reported.id AS reported_user_id,
//                 reported.unique_id AS reported_unique_id,
//                 reported.name AS reported_user_name,
//                 reported.profile_path AS reported_user_profile,
//                 COUNT(*) OVER (PARTITION BY r.reported_user_id)::INT AS total_reports_against_user
//             FROM reports r
//             JOIN users reporter ON reporter.id = r.reporter_id
//             JOIN users reported ON reported.id = r.reported_user_id
//         `;

//         const params = [];

//         if (status) {
//             query += ` WHERE r.status = $1`;
//             params.push(status);
//         }

//         query += ` ORDER BY r.created_at DESC`;

//         const result = await pool.query(query, params);
//         return result.rows;
//     } catch (err) {
//         throw err;
//     }
// };


// // =====================================================
// // 5. GET REPORT BY ID (INCLUDES TOTAL REPORTS AGAINST USER)
// // =====================================================
// const getReportById = async (reportId) => {
//     try {
//         const result = await pool.query(
//             `
//             SELECT
//                 r.*,
//                 reporter.name AS reporter_name,
//                 reporter.unique_id AS reporter_unique_id,
//                 reported.name AS reported_user_name,
//                 reported.unique_id AS reported_unique_id,
//                 (
//                     SELECT COUNT(*)::INT
//                     FROM reports r2
//                     WHERE r2.reported_user_id = r.reported_user_id
//                 ) AS total_reports_against_user
//             FROM reports r
//             JOIN users reporter ON reporter.id = r.reporter_id
//             JOIN users reported ON reported.id = r.reported_user_id
//             WHERE r.id = $1
//             `,
//             [reportId]
//         );

//         return result.rows[0] || null;
//     } catch (err) {
//         throw err;
//     }
// };

// =====================================================
// 3. GET REPORTS SUBMITTED BY A USER
// =====================================================
const getMyReports = async (reporterId) => {
    try {
        const result = await pool.query(
            `
            SELECT
                r.id,
                r.reason,
                r.description,
                r.status,
                r.is_banned,
                r.created_at,
                u.id AS reported_user_id,
                u.user_uid AS reported_unique_id,
                u.name AS reported_user_name,
                u.profile_image AS reported_user_profile,
                (
                    SELECT COUNT(*)::INT
                    FROM reports r2
                    WHERE r2.reported_user_id = r.reported_user_id
                ) AS total_reports_against_user
            FROM reports r
            JOIN users u ON u.id = r.reported_user_id
            WHERE r.reporter_id = $1
            ORDER BY r.created_at DESC
            `,
            [reporterId]
        );

        return result.rows;
    } catch (err) {
        throw err;
    }
};


// =====================================================
// 4. GET ALL REPORTS (ADMIN) - INCLUDES REPORT COUNT & BAN STATUS
// =====================================================
const getAllReports = async (status = null) => {
    try {
        let query = `
            SELECT
                r.id,
                r.reason,
                r.description,
                r.status,
                r.is_banned,
                r.created_at,
                r.updated_at,
                reporter.id AS reporter_id,
                reporter.user_uid AS reporter_unique_id,
                reporter.name AS reporter_name,
                reported.id AS reported_user_id,
                reported.user_uid AS reported_unique_id,
                reported.name AS reported_user_name,
                reported.profile_image AS reported_user_profile,
                COUNT(*) OVER (PARTITION BY r.reported_user_id)::INT AS total_reports_against_user
            FROM reports r
            JOIN users reporter ON reporter.id = r.reporter_id
            JOIN users reported ON reported.id = r.reported_user_id
        `;

        const params = [];

        if (status) {
            query += ` WHERE r.status = $1`;
            params.push(status);
        }

        query += ` ORDER BY r.created_at DESC`;

        const result = await pool.query(query, params);
        return result.rows;
    } catch (err) {
        throw err;
    }
};


// =====================================================
// 5. GET REPORT BY ID (INCLUDES TOTAL REPORTS AGAINST USER)
// =====================================================
const getReportById = async (reportId) => {
    try {
        const result = await pool.query(
            `
            SELECT
                r.*,
                reporter.name AS reporter_name,
                reporter.user_uid AS reporter_unique_id,
                reported.name AS reported_user_name,
                reported.user_uid AS reported_unique_id,
                reported.profile_image AS reported_user_profile,
                (
                    SELECT COUNT(*)::INT
                    FROM reports r2
                    WHERE r2.reported_user_id = r.reported_user_id
                ) AS total_reports_against_user
            FROM reports r
            JOIN users reporter ON reporter.id = r.reporter_id
            JOIN users reported ON reported.id = r.reported_user_id
            WHERE r.id = $1
            `,
            [reportId]
        );

        return result.rows[0] || null;
    } catch (err) {
        throw err;
    }
};


// =====================================================
// 6. UPDATE REPORT STATUS & BAN FIELD (ADMIN)
// =====================================================
const updateReportStatus = async (reportId, status, isBanned = null) => {
    try {
        const result = await pool.query(
            `
            UPDATE reports
            SET status = $1,
                is_banned = COALESCE($2, is_banned),
                updated_at = CURRENT_TIMESTAMP
            WHERE id = $3
            RETURNING *
            `,
            [status, isBanned, reportId]
        );

        return result.rows[0] || null;
    } catch (err) {
        throw err;
    }
};


// =====================================================
// 7. BAN / UNBAN REPORTED USER ACROSS ALL THEIR REPORTS
// =====================================================
const updateUserBanStatus = async (reportedUserId, isBanned) => {
    try {
        const result = await pool.query(
            `
            UPDATE reports
            SET is_banned = $1,
                status = CASE WHEN $1 = TRUE THEN 'resolved' ELSE status END,
                updated_at = CURRENT_TIMESTAMP
            WHERE reported_user_id = $2
            RETURNING *
            `,
            [isBanned, reportedUserId]
        );

        return result.rows;
    } catch (err) {
        throw err;
    }
};


// =====================================================
// 8. CHECK IF A USER IS BANNED
// =====================================================
const isUserBanned = async (userId) => {
    try {
        const result = await pool.query(
            `
            SELECT EXISTS (
                SELECT 1 FROM reports
                WHERE reported_user_id = $1
                AND is_banned = TRUE
            ) AS is_banned
            `,
            [userId]
        );

        return result.rows[0].is_banned;
    } catch (err) {
        throw err;
    }
};


// =====================================================
// 9. GET REPORT COUNT AGAINST A USER
// =====================================================
const getUserReportCount = async (reportedUserId) => {
    try {
        const result = await pool.query(
            `
            SELECT COUNT(*)::INT AS count
            FROM reports
            WHERE reported_user_id = $1
            `,
            [reportedUserId]
        );

        return result.rows[0].count;
    } catch (err) {
        throw err;
    }
};


// =====================================================
// 10. DELETE A REPORT (ADMIN)
// =====================================================
const deleteReport = async (reportId) => {
    try {
        const result = await pool.query(
            `
            DELETE FROM reports
            WHERE id = $1
            RETURNING *
            `,
            [reportId]
        );

        return result.rows[0] || null;
    } catch (err) {
        throw err;
    }
};


module.exports = {
    createReport,
    hasPendingReport,
    getMyReports,
    getAllReports,
    getReportById,
    updateReportStatus,
    updateUserBanStatus,
    isUserBanned,
    getUserReportCount,
    deleteReport
};