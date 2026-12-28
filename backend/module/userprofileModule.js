// module/userprofileModule.js
const pool = require("../config/connection");

// =====================================================
// CREATE USER_DETAILS TABLE
// =====================================================
(async () => {
    try {
        await pool.query(`
            CREATE TABLE IF NOT EXISTS user_details (
                id SERIAL PRIMARY KEY,
                user_id INT UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,

                primary_address TEXT NOT NULL,
                primary_landmark TEXT NOT NULL,
                primary_city VARCHAR(100) NOT NULL,
                primary_state VARCHAR(100) NOT NULL,
                primary_pincode VARCHAR(10) NOT NULL,
                primary_contact_no VARCHAR(15) NOT NULL,

                secondary_address TEXT DEFAULT NULL,
                secondary_landmark TEXT DEFAULT NULL,
                secondary_city VARCHAR(100) DEFAULT NULL,
                secondary_state VARCHAR(100) DEFAULT NULL,
                secondary_pincode VARCHAR(10) DEFAULT NULL,
                secondary_contact_no VARCHAR(15) DEFAULT NULL,

                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `);
        console.log("user_details table ready");
    } catch (err) {
        console.error("Error creating user_details table:", err.message);
    }
})();

// =====================================================
// 1. CREATE USER DETAILS (USER ROLE ONLY, INSERT ONCE)
// =====================================================
const upsertUserDetails = async (
    userId,
    primary_address,
    primary_landmark,
    primary_city,
    primary_state,
    primary_pincode,
    primary_contact_no,
    secondary_address = null,
    secondary_landmark = null,
    secondary_city = null,
    secondary_state = null,
    secondary_pincode = null,
    secondary_contact_no = null
) => {
    // Ensure account is a regular user (not admin)
    const userCheck = await pool.query(
        `SELECT id FROM users WHERE id = $1 AND role = 'user' LIMIT 1`,
        [userId]
    );
    if (userCheck.rows.length === 0) {
        return { allowed: false, message: "Only regular users can save user details" };
    }

    const result = await pool.query(
        `
        INSERT INTO user_details (
            user_id, primary_address, primary_landmark, primary_city,
            primary_state, primary_pincode, primary_contact_no,
            secondary_address, secondary_landmark, secondary_city,
            secondary_state, secondary_pincode, secondary_contact_no
        )
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
        ON CONFLICT (user_id) DO NOTHING
        RETURNING *
        `,
        [
            userId,
            primary_address,
            primary_landmark,
            primary_city,
            primary_state,
            primary_pincode,
            primary_contact_no,
            secondary_address,
            secondary_landmark,
            secondary_city,
            secondary_state,
            secondary_pincode,
            secondary_contact_no
        ]
    );

    if (result.rows.length === 0) {
        return { allowed: true, exists: true, message: "User details already exist" };
    }

    return { allowed: true, exists: false, details: result.rows[0] };
};

// =====================================================
// 2. GET LOGGED-IN USER'S FULL DETAILS (USER ROLE ONLY)
// =====================================================
const getFullUserDetails = async (userId) => {
    const result = await pool.query(
        `
        SELECT
            u.id AS user_id,
            u.user_uid,
            u.name,
            u.email,
            u.phone_number,
            u.auth_provider,
            u.profile_image,
            u.created_at AS user_created_at,
            d.id AS details_id,
            d.primary_address,
            d.primary_landmark,
            d.primary_city,
            d.primary_state,
            d.primary_pincode,
            d.primary_contact_no,
            d.secondary_address,
            d.secondary_landmark,
            d.secondary_city,
            d.secondary_state,
            d.secondary_pincode,
            d.secondary_contact_no,
            d.created_at AS details_created_at,
            d.updated_at AS details_updated_at
        FROM users u
        LEFT JOIN user_details d ON u.id = d.user_id
        WHERE u.id = $1 AND u.role = 'user'
        LIMIT 1
        `,
        [userId]
    );

    return result.rows[0] || null;
};

// =====================================================
// 3. UPDATE LOGGED-IN USER'S DETAILS BY USER_ID
// =====================================================
const updateUserDetailsByUserId = async (
    userId,
    primary_address,
    primary_landmark,
    primary_city,
    primary_state,
    primary_pincode,
    primary_contact_no,
    secondary_address = null,
    secondary_landmark = null,
    secondary_city = null,
    secondary_state = null,
    secondary_pincode = null,
    secondary_contact_no = null
) => {
    const result = await pool.query(
        `
        UPDATE user_details ud
        SET
            primary_address = $2,
            primary_landmark = $3,
            primary_city = $4,
            primary_state = $5,
            primary_pincode = $6,
            primary_contact_no = $7,
            secondary_address = $8,
            secondary_landmark = $9,
            secondary_city = $10,
            secondary_state = $11,
            secondary_pincode = $12,
            secondary_contact_no = $13,
            updated_at = CURRENT_TIMESTAMP
        FROM users u
        WHERE ud.user_id = u.id
          AND ud.user_id = $1
          AND u.role = 'user'
        RETURNING ud.*
        `,
        [
            userId,
            primary_address,
            primary_landmark,
            primary_city,
            primary_state,
            primary_pincode,
            primary_contact_no,
            secondary_address,
            secondary_landmark,
            secondary_city,
            secondary_state,
            secondary_pincode,
            secondary_contact_no
        ]
    );

    return result.rows[0] || null;
};

// =====================================================
// 4. DELETE LOGGED-IN USER'S OWN DETAILS BY USER_ID
// =====================================================
const deleteUserDetailsByUserId = async (userId) => {
    const result = await pool.query(
        `
        DELETE FROM user_details ud
        USING users u
        WHERE ud.user_id = u.id
          AND ud.user_id = $1
          AND u.role = 'user'
        RETURNING ud.*
        `,
        [userId]
    );

    return result.rows[0] || null;
};

module.exports = {
    upsertUserDetails,
    getFullUserDetails,
    updateUserDetailsByUserId,
    deleteUserDetailsByUserId
};