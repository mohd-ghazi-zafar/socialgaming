// module/signupTeamModule.js
const pool = require("../config/connection");

// =====================================================
// CREATE TEAM_MEMBERS TABLE
// =====================================================
(async () => {
    try {
        await pool.query(`
            CREATE TABLE IF NOT EXISTS team_members (
                id SERIAL PRIMARY KEY,
                team_uid VARCHAR(50) UNIQUE NOT NULL,
                name VARCHAR(255) NOT NULL,
                phone_number VARCHAR(20) UNIQUE NOT NULL,
                password_hash TEXT NOT NULL,

                role VARCHAR(30) NOT NULL
                    CHECK (role IN ('agent', 'support', 'management')),

                country VARCHAR(100) NOT NULL,
                home_town VARCHAR(255) NOT NULL,
                tribe VARCHAR(255) NOT NULL,
                profile_image TEXT,

                approval_status VARCHAR(20) NOT NULL DEFAULT 'pending'
                    CHECK (approval_status IN ('pending', 'approved', 'rejected')),
                approved_by INT DEFAULT NULL,
                approved_at TIMESTAMP DEFAULT NULL,
                rejection_reason TEXT DEFAULT NULL,

                is_active BOOLEAN NOT NULL DEFAULT TRUE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

                FOREIGN KEY (approved_by)
                    REFERENCES admins(id)
                    ON DELETE SET NULL
            );
        `);

        console.log("team_members table ready");
    } catch (err) {
        console.error("Error creating team_members table:", err.message);
    }
})();

// =====================================================
// 1. TEAM MEMBER SIGNUP (DEFAULT: pending APPROVAL)
// =====================================================
const createTeamMember = async ({
    team_uid,
    name,
    phone_number,
    password_hash,
    role,
    country,
    home_town,
    tribe,
    profile_image
}) => {
    const result = await pool.query(
        `
        INSERT INTO team_members (
            team_uid, name, phone_number, password_hash,
            role, country, home_town, tribe, profile_image,
            approval_status
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'pending')
        RETURNING
            id, team_uid, name, phone_number, role,
            country, home_town, tribe, profile_image,
            approval_status, is_active, created_at
        `,
        [
            team_uid,
            name,
            phone_number,
            password_hash,
            role,
            country,
            home_town,
            tribe,
            profile_image || null
        ]
    );

    return result.rows[0];
};

// =====================================================
// 2. FIND TEAM MEMBER FOR LOGIN (BY PHONE OR TEAM_UID)
// =====================================================
const findTeamMemberForLogin = async (identifier) => {
    const result = await pool.query(
        `
        SELECT *
        FROM team_members
        WHERE phone_number = $1 OR team_uid = $1
        LIMIT 1
        `,
        [identifier]
    );

    return result.rows[0] || null;
};

// =====================================================
// 3. ADMIN: APPROVE OR REJECT TEAM MEMBER
// =====================================================
const updateTeamApprovalStatus = async (identifier, { status, adminId, rejectionReason = null }) => {
    const isNumeric = /^\d+$/.test(String(identifier));
    const whereColumn = isNumeric ? "id" : "team_uid";

    const result = await pool.query(
        `
        UPDATE team_members
        SET
            approval_status = $1,
            approved_by = $2,
            approved_at = CASE WHEN $1 = 'approved' THEN CURRENT_TIMESTAMP ELSE NULL END,
            rejection_reason = CASE WHEN $1 = 'rejected' THEN $3 ELSE NULL END,
            updated_at = CURRENT_TIMESTAMP
        WHERE ${whereColumn} = $4
        RETURNING
            id, team_uid, name, phone_number, role,
            country, home_town, tribe, profile_image,
            approval_status, approved_by, approved_at, rejection_reason, updated_at
        `,
        [status, adminId, rejectionReason, identifier]
    );

    return result.rows[0] || null;
};

// =====================================================
// 4. ADMIN: GET ALL TEAM MEMBERS (FILTER BY ROLE / STATUS)
// =====================================================
const getAllTeamMembers = async ({ role, approval_status } = {}) => {
    const conditions = [];
    const params = [];

    if (role) {
        params.push(role);
        conditions.push(`t.role = $${params.length}`);
    }
    if (approval_status) {
        params.push(approval_status);
        conditions.push(`t.approval_status = $${params.length}`);
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

    const result = await pool.query(
        `
        SELECT
            t.id, t.team_uid, t.name, t.phone_number, t.role,
            t.country, t.home_town, t.tribe, t.profile_image,
            t.approval_status, t.approved_by, t.approved_at,
            t.rejection_reason, t.is_active, t.created_at,
            a.name AS approved_by_name
        FROM team_members t
        LEFT JOIN admins a ON a.id = t.approved_by
        ${whereClause}
        ORDER BY t.created_at DESC
        `,
        params
    );

    return result.rows;
};

// =====================================================
// 5. GET SINGLE TEAM MEMBER BY ID OR TEAM_UID
// =====================================================
const getTeamMemberById = async (identifier) => {
    const isNumeric = /^\d+$/.test(String(identifier));
    const whereColumn = isNumeric ? "id" : "team_uid";

    const result = await pool.query(
        `
        SELECT
            id, team_uid, name, phone_number, role,
            country, home_town, tribe, profile_image,
            approval_status, approved_by, approved_at,
            rejection_reason, is_active, created_at, updated_at
        FROM team_members
        WHERE ${whereColumn} = $1
        LIMIT 1
        `,
        [identifier]
    );

    return result.rows[0] || null;
};

// =====================================================
// 6. ADMIN: DELETE TEAM MEMBER
// =====================================================
const deleteTeamMember = async (identifier) => {
    const isNumeric = /^\d+$/.test(String(identifier));
    const whereColumn = isNumeric ? "id" : "team_uid";

    const result = await pool.query(
        `
        DELETE FROM team_members
        WHERE ${whereColumn} = $1
        RETURNING id, team_uid, name, phone_number, role
        `,
        [identifier]
    );

    return result.rows[0] || null;
};

module.exports = {
    createTeamMember,
    findTeamMemberForLogin,
    updateTeamApprovalStatus,
    getAllTeamMembers,
    getTeamMemberById,
    deleteTeamMember
};