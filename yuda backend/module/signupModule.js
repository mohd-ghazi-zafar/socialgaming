// modules/AuthModule.js
const pool = require("../config/connection");

// =====================================================
// CREATE USERS & OTP TABLES
// =====================================================
(async () => {
    try {
        await pool.query(`
            CREATE TABLE IF NOT EXISTS users (
                id SERIAL PRIMARY KEY,
                user_uid VARCHAR(50) UNIQUE NOT NULL,
                role VARCHAR(50) DEFAULT 'user'
                    CHECK (role IN ('user', 'admin')),
                auth_provider VARCHAR(50) NOT NULL
                    CHECK (auth_provider IN ('phone', 'google', 'apple', 'facebook', 'snapchat')),
                provider_id VARCHAR(255),
                phone_number VARCHAR(20) UNIQUE,
                email VARCHAR(255) UNIQUE,
                password_hash TEXT,
                name VARCHAR(255) NOT NULL,
                gender VARCHAR(30),
                age INT,
                profile_image TEXT,
                is_verified BOOLEAN DEFAULT FALSE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `);

        // Ensure existing table constraint also only allows 'user' and 'admin'
        await pool.query(`
            ALTER TABLE users
            DROP CONSTRAINT IF EXISTS users_role_check;

            ALTER TABLE users
            ADD CONSTRAINT users_role_check
            CHECK (role IN ('user', 'admin'));
        `);

        await pool.query(`
            CREATE TABLE IF NOT EXISTS otp_verifications (
                id SERIAL PRIMARY KEY,
                phone_number VARCHAR(20) NOT NULL,
                otp_code VARCHAR(6) NOT NULL,
                expires_at TIMESTAMP NOT NULL,
                is_used BOOLEAN DEFAULT FALSE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `);

        console.log("Users and OTP verification tables ready");
    } catch (err) {
        console.error("Error creating auth tables:", err.message);
    }
})();

// =====================================================
// 1. SAVE GENERATED 6-DIGIT OTP
// =====================================================
const saveOtp = async (phone_number, otp_code, expires_at) => {
    try {
        await pool.query(
            `UPDATE otp_verifications SET is_used = TRUE WHERE phone_number = $1 AND is_used = FALSE`,
            [phone_number]
        );

        const result = await pool.query(
            `
            INSERT INTO otp_verifications (phone_number, otp_code, expires_at)
            VALUES ($1, $2, $3)
            RETURNING *
            `,
            [phone_number, otp_code, expires_at]
        );

        return result.rows[0];
    } catch (err) {
        throw err;
    }
};

// =====================================================
// 2. VERIFY 6-DIGIT OTP
// =====================================================
const verifyOtpRecord = async (phone_number, otp_code) => {
    try {
        const result = await pool.query(
            `
            SELECT *
            FROM otp_verifications
            WHERE phone_number = $1
              AND otp_code = $2
              AND is_used = FALSE
              AND expires_at > CURRENT_TIMESTAMP
            ORDER BY created_at DESC
            LIMIT 1
            `,
            [phone_number, otp_code]
        );

        if (!result.rows[0]) {
            return null;
        }

        await pool.query(
            `UPDATE otp_verifications SET is_used = TRUE WHERE id = $1`,
            [result.rows[0].id]
        );

        return result.rows[0];
    } catch (err) {
        throw err;
    }
};

// =====================================================
// 3. CREATE PHONE USER
// =====================================================
const createPhoneUser = async (userData) => {
    try {
        const result = await pool.query(
            `
            INSERT INTO users (
                user_uid,
                role,
                auth_provider,
                phone_number,
                password_hash,
                name,
                gender,
                age,
                profile_image,
                is_verified
            )
            VALUES ($1, $2, 'phone', $3, $4, $5, $6, $7, $8, TRUE)
            RETURNING id, user_uid, role, auth_provider, phone_number, name, gender, age, profile_image, is_verified, created_at
            `,
            [
                userData.user_uid,
                userData.role || "user",
                userData.phone_number,
                userData.password_hash,
                userData.name,
                userData.gender || null,
                userData.age || null,
                userData.profile_image || null
            ]
        );

        return result.rows[0];
    } catch (err) {
        throw err;
    }
};

// =====================================================
// 4. FIND OR CREATE SOCIAL USER (GOOGLE, APPLE, FB, SNAPCHAT)
// =====================================================
const upsertSocialUser = async (socialData) => {
    try {
        const existing = await pool.query(
            `
            SELECT id, user_uid, role, auth_provider, provider_id, email, name, gender, age, profile_image, is_verified, created_at
            FROM users
            WHERE auth_provider = $1 AND provider_id = $2
            LIMIT 1
            `,
            [socialData.auth_provider, socialData.provider_id]
        );

        if (existing.rows[0]) {
            return { user: existing.rows[0], isNewUser: false };
        }

        const result = await pool.query(
            `
            INSERT INTO users (
                user_uid,
                role,
                auth_provider,
                provider_id,
                email,
                name,
                gender,
                age,
                profile_image,
                is_verified
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, TRUE)
            RETURNING id, user_uid, role, auth_provider, provider_id, email, name, gender, age, profile_image, is_verified, created_at
            `,
            [
                socialData.user_uid,
                socialData.role || "user",
                socialData.auth_provider,
                socialData.provider_id,
                socialData.email || null,
                socialData.name,
                socialData.gender || null,
                socialData.age || null,
                socialData.profile_image || null
            ]
        );

        return { user: result.rows[0], isNewUser: true };
    } catch (err) {
        throw err;
    }
};

// =====================================================
// 5. FIND USER BY UNIQUE ID (user_uid) OR PHONE NUMBER
// =====================================================
const findUserForLogin = async (identifier) => {
    try {
        const result = await pool.query(
            `
            SELECT *
            FROM users
            WHERE user_uid = $1 OR phone_number = $1
            LIMIT 1
            `,
            [identifier]
        );

        return result.rows[0] || null;
    } catch (err) {
        throw err;
    }
};

// =====================================================
// 6. GET ALL USERS
// =====================================================
const getAllUsers = async () => {
    try {
        const result = await pool.query(
            `
            SELECT id, user_uid, role, auth_provider, phone_number, email, name, gender, age, profile_image, is_verified, created_at
            FROM users
            ORDER BY created_at DESC
            `
        );

        return result.rows;
    } catch (err) {
        throw err;
    }
};

// =====================================================
// UPDATE USER (BY id OR user_uid)
// =====================================================
const updateUser = async (identifier, data) => {
    try {
        const allowedFields = [
            "role",
            "phone_number",
            "email",
            "password_hash",
            "name",
            "gender",
            "age",
            "profile_image",
            "is_verified"
        ];

        const fields = allowedFields.filter((field) =>
            Object.prototype.hasOwnProperty.call(data, field)
        );

        const isNumeric = /^\d+$/.test(String(identifier));
        const whereColumn = isNumeric ? "id" : "user_uid";

        if (fields.length === 0) {
            const existing = await pool.query(
                `SELECT id, user_uid, role, auth_provider, provider_id, phone_number, email, name, gender, age, profile_image, is_verified, created_at, updated_at FROM users WHERE ${whereColumn} = $1`,
                [identifier]
            );
            return existing.rows[0] || null;
        }

        const values = fields.map((field) => data[field]);
        const setClause = fields.map(
            (field, index) => `"${field}" = $${index + 1}`
        );

        values.push(identifier);

        const result = await pool.query(
            `
            UPDATE users
            SET
                ${setClause.join(", ")},
                updated_at = CURRENT_TIMESTAMP
            WHERE ${whereColumn} = $${values.length}
            RETURNING id, user_uid, role, auth_provider, provider_id, phone_number, email, name, gender, age, profile_image, is_verified, created_at, updated_at
            `,
            values
        );

        return result.rows[0] || null;
    } catch (err) {
        throw err;
    }
};

// =====================================================
// DELETE USER (BY id OR user_uid)
// =====================================================
const deleteUser = async (identifier) => {
    try {
        const isNumeric = /^\d+$/.test(String(identifier));
        const whereColumn = isNumeric ? "id" : "user_uid";

        const result = await pool.query(
            `
            DELETE FROM users
            WHERE ${whereColumn} = $1
            RETURNING id, user_uid, role, phone_number, email, name
            `,
            [identifier]
        );

        return result.rows[0] || null;
    } catch (err) {
        throw err;
    }
};

// =====================================================
// 7. GET MY PROFILE (WITH is_banned FROM REPORTS TABLE)
// =====================================================
const getUserProfile = async (identifier) => {
    try {
        const isNumeric = /^\d+$/.test(String(identifier));
        const whereColumn = isNumeric ? "id" : "user_uid";

        const result = await pool.query(
            `
            SELECT
                u.id,
                u.user_uid,
                u.role,
                u.auth_provider,
                u.phone_number,
                u.email,
                u.name,
                u.gender,
                u.age,
                u.profile_image,
                u.is_verified,
                u.created_at,
                u.updated_at,
                EXISTS (
                    SELECT 1 FROM reports r
                    WHERE r.reported_user_id = u.id
                    AND r.is_banned = TRUE
                ) AS is_banned
            FROM users u
            WHERE u.${whereColumn} = $1
            LIMIT 1
            `,
            [identifier]
        );

        return result.rows[0] || null;
    } catch (err) {
        throw err;
    }
};


module.exports = {
    saveOtp,
    verifyOtpRecord,
    createPhoneUser,
    upsertSocialUser,
    findUserForLogin,
    getAllUsers,
    updateUser,
    deleteUser,
    getUserProfile
};
   