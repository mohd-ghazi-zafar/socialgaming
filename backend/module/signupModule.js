// // modules/AuthModule.js
// const pool = require("../config/connection");

// // =====================================================
// // CREATE USERS & OTP TABLES
// // =====================================================
// (async () => {
//     try {
//         await pool.query(`
//             CREATE TABLE IF NOT EXISTS users (
//                 id SERIAL PRIMARY KEY,
//                 user_uid VARCHAR(50) UNIQUE NOT NULL,
//                 role VARCHAR(50) DEFAULT 'user'
//                     CHECK (role IN ('user', 'admin')),
//                 auth_provider VARCHAR(50) NOT NULL
//                     CHECK (auth_provider IN ('phone', 'google', 'apple', 'facebook', 'snapchat')),
//                 provider_id VARCHAR(255),
//                 phone_number VARCHAR(20) UNIQUE,
//                 email VARCHAR(255) UNIQUE,
//                 password_hash TEXT,
//                 name VARCHAR(255) NOT NULL,
//                 gender VARCHAR(30),
//                 age INT,
//                 profile_image TEXT,
//                 is_verified BOOLEAN DEFAULT FALSE,
//                 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
//                 updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
//             );
//         `);

//         // Ensure existing table constraint also only allows 'user' and 'admin'
//         await pool.query(`
//             ALTER TABLE users
//             DROP CONSTRAINT IF EXISTS users_role_check;

//             ALTER TABLE users
//             ADD CONSTRAINT users_role_check
//             CHECK (role IN ('user', 'admin'));
//         `);

//         await pool.query(`
//             CREATE TABLE IF NOT EXISTS otp_verifications (
//                 id SERIAL PRIMARY KEY,
//                 phone_number VARCHAR(20) NOT NULL,
//                 otp_code VARCHAR(6) NOT NULL,
//                 expires_at TIMESTAMP NOT NULL,
//                 is_used BOOLEAN DEFAULT FALSE,
//                 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
//             );
//         `);

//         console.log("Users and OTP verification tables ready");
//     } catch (err) {
//         console.error("Error creating auth tables:", err.message);
//     }
// })();

// // =====================================================
// // 1. SAVE GENERATED 6-DIGIT OTP
// // =====================================================
// const saveOtp = async (phone_number, otp_code, expires_at) => {
//     try {
//         await pool.query(
//             `UPDATE otp_verifications SET is_used = TRUE WHERE phone_number = $1 AND is_used = FALSE`,
//             [phone_number]
//         );

//         const result = await pool.query(
//             `
//             INSERT INTO otp_verifications (phone_number, otp_code, expires_at)
//             VALUES ($1, $2, $3)
//             RETURNING *
//             `,
//             [phone_number, otp_code, expires_at]
//         );

//         return result.rows[0];
//     } catch (err) {
//         throw err;
//     }
// };

// // =====================================================
// // 2. VERIFY 6-DIGIT OTP
// // =====================================================
// const verifyOtpRecord = async (phone_number, otp_code) => {
//     try {
//         const result = await pool.query(
//             `
//             SELECT *
//             FROM otp_verifications
//             WHERE phone_number = $1
//               AND otp_code = $2
//               AND is_used = FALSE
//               AND expires_at > CURRENT_TIMESTAMP
//             ORDER BY created_at DESC
//             LIMIT 1
//             `,
//             [phone_number, otp_code]
//         );

//         if (!result.rows[0]) {
//             return null;
//         }

//         await pool.query(
//             `UPDATE otp_verifications SET is_used = TRUE WHERE id = $1`,
//             [result.rows[0].id]
//         );

//         return result.rows[0];
//     } catch (err) {
//         throw err;
//     }
// };

// // =====================================================
// // 3. CREATE PHONE USER
// // =====================================================
// const createPhoneUser = async (userData) => {
//     try {
//         const result = await pool.query(
//             `
//             INSERT INTO users (
//                 user_uid,
//                 role,
//                 auth_provider,
//                 phone_number,
//                 password_hash,
//                 name,
//                 gender,
//                 age,
//                 profile_image,
//                 is_verified
//             )
//             VALUES ($1, $2, 'phone', $3, $4, $5, $6, $7, $8, TRUE)
//             RETURNING id, user_uid, role, auth_provider, phone_number, name, gender, age, profile_image, is_verified, created_at
//             `,
//             [
//                 userData.user_uid,
//                 userData.role || "user",
//                 userData.phone_number,
//                 userData.password_hash,
//                 userData.name,
//                 userData.gender || null,
//                 userData.age || null,
//                 userData.profile_image || null
//             ]
//         );

//         return result.rows[0];
//     } catch (err) {
//         throw err;
//     }
// };

// // =====================================================
// // 4. FIND OR CREATE SOCIAL USER (GOOGLE, APPLE, FB, SNAPCHAT)
// // =====================================================
// const upsertSocialUser = async (socialData) => {
//     try {
//         const existing = await pool.query(
//             `
//             SELECT id, user_uid, role, auth_provider, provider_id, email, name, gender, age, profile_image, is_verified, created_at
//             FROM users
//             WHERE auth_provider = $1 AND provider_id = $2
//             LIMIT 1
//             `,
//             [socialData.auth_provider, socialData.provider_id]
//         );

//         if (existing.rows[0]) {
//             return { user: existing.rows[0], isNewUser: false };
//         }

//         const result = await pool.query(
//             `
//             INSERT INTO users (
//                 user_uid,
//                 role,
//                 auth_provider,
//                 provider_id,
//                 email,
//                 name,
//                 gender,
//                 age,
//                 profile_image,
//                 is_verified
//             )
//             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, TRUE)
//             RETURNING id, user_uid, role, auth_provider, provider_id, email, name, gender, age, profile_image, is_verified, created_at
//             `,
//             [
//                 socialData.user_uid,
//                 socialData.role || "user",
//                 socialData.auth_provider,
//                 socialData.provider_id,
//                 socialData.email || null,
//                 socialData.name,
//                 socialData.gender || null,
//                 socialData.age || null,
//                 socialData.profile_image || null
//             ]
//         );

//         return { user: result.rows[0], isNewUser: true };
//     } catch (err) {
//         throw err;
//     }
// };

// // =====================================================
// // 5. FIND USER BY UNIQUE ID (user_uid) OR PHONE NUMBER
// // =====================================================
// const findUserForLogin = async (identifier) => {
//     try {
//         const result = await pool.query(
//             `
//             SELECT *
//             FROM users
//             WHERE user_uid = $1 OR phone_number = $1
//             LIMIT 1
//             `,
//             [identifier]
//         );

//         return result.rows[0] || null;
//     } catch (err) {
//         throw err;
//     }
// };

// // =====================================================
// // 6. GET ALL USERS
// // =====================================================
// const getAllUsers = async () => {
//     try {
//         const result = await pool.query(
//             `
//             SELECT id, user_uid, role, auth_provider, phone_number, email, name, gender, age, profile_image, is_verified, created_at
//             FROM users
//             ORDER BY created_at DESC
//             `
//         );

//         return result.rows;
//     } catch (err) {
//         throw err;
//     }
// };

// // =====================================================
// // UPDATE USER (BY id OR user_uid)
// // =====================================================
// const updateUser = async (identifier, data) => {
//     try {
//         const allowedFields = [
//             "role",
//             "phone_number",
//             "email",
//             "password_hash",
//             "name",
//             "gender",
//             "age",
//             "profile_image",
//             "is_verified"
//         ];

//         const fields = allowedFields.filter((field) =>
//             Object.prototype.hasOwnProperty.call(data, field)
//         );

//         const isNumeric = /^\d+$/.test(String(identifier));
//         const whereColumn = isNumeric ? "id" : "user_uid";

//         if (fields.length === 0) {
//             const existing = await pool.query(
//                 `SELECT id, user_uid, role, auth_provider, provider_id, phone_number, email, name, gender, age, profile_image, is_verified, created_at, updated_at FROM users WHERE ${whereColumn} = $1`,
//                 [identifier]
//             );
//             return existing.rows[0] || null;
//         }

//         const values = fields.map((field) => data[field]);
//         const setClause = fields.map(
//             (field, index) => `"${field}" = $${index + 1}`
//         );

//         values.push(identifier);

//         const result = await pool.query(
//             `
//             UPDATE users
//             SET
//                 ${setClause.join(", ")},
//                 updated_at = CURRENT_TIMESTAMP
//             WHERE ${whereColumn} = $${values.length}
//             RETURNING id, user_uid, role, auth_provider, provider_id, phone_number, email, name, gender, age, profile_image, is_verified, created_at, updated_at
//             `,
//             values
//         );

//         return result.rows[0] || null;
//     } catch (err) {
//         throw err;
//     }
// };

// // =====================================================
// // DELETE USER (BY id OR user_uid)
// // =====================================================
// const deleteUser = async (identifier) => {
//     try {
//         const isNumeric = /^\d+$/.test(String(identifier));
//         const whereColumn = isNumeric ? "id" : "user_uid";

//         const result = await pool.query(
//             `
//             DELETE FROM users
//             WHERE ${whereColumn} = $1
//             RETURNING id, user_uid, role, phone_number, email, name
//             `,
//             [identifier]
//         );

//         return result.rows[0] || null;
//     } catch (err) {
//         throw err;
//     }
// };

// // =====================================================
// // 7. GET MY PROFILE (WITH is_banned FROM REPORTS TABLE)
// // =====================================================
// const getUserProfile = async (identifier) => {
//     try {
//         const isNumeric = /^\d+$/.test(String(identifier));
//         const whereColumn = isNumeric ? "id" : "user_uid";

//         const result = await pool.query(
//             `
//             SELECT
//                 u.id,
//                 u.user_uid,
//                 u.role,
//                 u.auth_provider,
//                 u.phone_number,
//                 u.email,
//                 u.name,
//                 u.gender,
//                 u.age,
//                 u.profile_image,
//                 u.is_verified,
//                 u.created_at,
//                 u.updated_at,
//                 EXISTS (
//                     SELECT 1 FROM reports r
//                     WHERE r.reported_user_id = u.id
//                     AND r.is_banned = TRUE
//                 ) AS is_banned
//             FROM users u
//             WHERE u.${whereColumn} = $1
//             LIMIT 1
//             `,
//             [identifier]
//         );

//         return result.rows[0] || null;
//     } catch (err) {
//         throw err;
//     }
// };


// module.exports = {
//     saveOtp,
//     verifyOtpRecord,
//     createPhoneUser,
//     upsertSocialUser,
//     findUserForLogin,
//     getAllUsers,
//     updateUser,
//     deleteUser,
//     getUserProfile
// };
   


// // modules/AuthModule.js
// const pool = require("../config/connection");

// // =====================================================
// // CREATE USERS & OTP TABLES + UPDATE EXISTING SCHEMA
// // =====================================================

// (async () => {
//     try {
//         await pool.query(`
//             CREATE TABLE IF NOT EXISTS users (
//                 id SERIAL PRIMARY KEY,
//                 user_uid VARCHAR(50) UNIQUE NOT NULL,

//                 role VARCHAR(50) DEFAULT 'user'
//                     CHECK (role IN ('user', 'admin', 'agent', 'coin', 'support')),

//                 auth_provider VARCHAR(50) NOT NULL
//                     CHECK (auth_provider IN ('phone', 'google', 'apple', 'facebook', 'snapchat')),

//                 provider_id VARCHAR(255),
//                 phone_number VARCHAR(20) UNIQUE,
//                 email VARCHAR(255) UNIQUE,
//                 password_hash TEXT,
//                 name VARCHAR(255) NOT NULL,
//                 gender VARCHAR(30),
//                 age INT,
//                 profile_image TEXT,

//                 -- NEW PROFILE FIELDS
//                 self_introduction TEXT,
//                 my_hometown VARCHAR(255),
//                 residency VARCHAR(255),

//                 is_verified BOOLEAN DEFAULT FALSE,
//                 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
//                 updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
//             );
//         `);

//         // Add new columns to existing installations
//         await pool.query(`
//             ALTER TABLE users
//             ADD COLUMN IF NOT EXISTS self_introduction TEXT,
//             ADD COLUMN IF NOT EXISTS my_hometown VARCHAR(255),
//             ADD COLUMN IF NOT EXISTS residency VARCHAR(255);
//         `);

//         // Update role constraint
//         await pool.query(`
//             ALTER TABLE users
//             DROP CONSTRAINT IF EXISTS users_role_check;

//             ALTER TABLE users
//             ADD CONSTRAINT users_role_check
//             CHECK (role IN ('user', 'admin', 'agent', 'coin', 'support'));
//         `);

//         // OTP TABLE
//         await pool.query(`
//             CREATE TABLE IF NOT EXISTS otp_verifications (
//                 id SERIAL PRIMARY KEY,
//                 phone_number VARCHAR(20) NOT NULL,
//                 otp_code VARCHAR(6) NOT NULL,
//                 expires_at TIMESTAMP NOT NULL,
//                 is_used BOOLEAN DEFAULT FALSE,
//                 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
//             );
//         `);

//         console.log("Users and OTP verification tables ready");

//     } catch (err) {
//         console.error("Error creating auth tables:", err.message);
//     }
// })();


// // =====================================================
// // 1. SAVE GENERATED 6-DIGIT OTP
// // =====================================================

// const saveOtp = async (phone_number, otp_code, expires_at) => {
//     await pool.query(
//         `UPDATE otp_verifications
//          SET is_used = TRUE
//          WHERE phone_number = $1 AND is_used = FALSE`,
//         [phone_number]
//     );

//     const result = await pool.query(
//         `
//         INSERT INTO otp_verifications
//         (phone_number, otp_code, expires_at)
//         VALUES ($1, $2, $3)
//         RETURNING *
//         `,
//         [phone_number, otp_code, expires_at]
//     );

//     return result.rows[0];
// };


// // =====================================================
// // 2. VERIFY 6-DIGIT OTP
// // =====================================================

// const verifyOtpRecord = async (phone_number, otp_code) => {
//     const result = await pool.query(
//         `
//         SELECT *
//         FROM otp_verifications
//         WHERE phone_number = $1
//           AND otp_code = $2
//           AND is_used = FALSE
//           AND expires_at > CURRENT_TIMESTAMP
//         ORDER BY created_at DESC
//         LIMIT 1
//         `,
//         [phone_number, otp_code]
//     );

//     if (!result.rows[0]) {
//         return null;
//     }

//     await pool.query(
//         `UPDATE otp_verifications
//          SET is_used = TRUE
//          WHERE id = $1`,
//         [result.rows[0].id]
//     );

//     return result.rows[0];
// };


// // =====================================================
// // 3. CREATE PHONE USER
// // =====================================================

// const createPhoneUser = async (userData) => {
//     const result = await pool.query(
//         `
//         INSERT INTO users (
//             user_uid,
//             role,
//             auth_provider,
//             phone_number,
//             password_hash,
//             name,
//             gender,
//             age,
//             profile_image,
//             is_verified
//         )
//         VALUES ($1, 'user', 'phone', $2, $3, $4, $5, $6, $7, TRUE)
//         RETURNING
//             id, user_uid, role, auth_provider,
//             phone_number, name, gender, age,
//             profile_image, is_verified, created_at
//         `,
//         [
//             userData.user_uid,
//             userData.phone_number,
//             userData.password_hash,
//             userData.name,
//             userData.gender || null,
//             userData.age || null,
//             userData.profile_image || null
//         ]
//     );

//     return result.rows[0];
// };


// // =====================================================
// // 4. FIND OR CREATE SOCIAL USER
// // GOOGLE, APPLE, FACEBOOK, SNAPCHAT
// // =====================================================

// const upsertSocialUser = async (socialData) => {

//     const existing = await pool.query(
//         `
//         SELECT
//             id, user_uid, role, auth_provider,
//             provider_id, email, name, gender,
//             age, profile_image, is_verified, created_at
//         FROM users
//         WHERE auth_provider = $1 AND provider_id = $2
//         LIMIT 1
//         `,
//         [
//             socialData.auth_provider,
//             socialData.provider_id
//         ]
//     );

//     if (existing.rows[0]) {
//         return {
//             user: existing.rows[0],
//             isNewUser: false
//         };
//     }

//     const result = await pool.query(
//         `
//         INSERT INTO users (
//             user_uid,
//             role,
//             auth_provider,
//             provider_id,
//             email,
//             name,
//             gender,
//             age,
//             profile_image,
//             is_verified
//         )
//         VALUES ($1, 'user', $2, $3, $4, $5, $6, $7, $8, TRUE)
//         RETURNING
//             id, user_uid, role, auth_provider,
//             provider_id, email, name, gender,
//             age, profile_image, is_verified, created_at
//         `,
//         [
//             socialData.user_uid,
//             socialData.auth_provider,
//             socialData.provider_id,
//             socialData.email || null,
//             socialData.name,
//             socialData.gender || null,
//             socialData.age || null,
//             socialData.profile_image || null
//         ]
//     );

//     return {
//         user: result.rows[0],
//         isNewUser: true
//     };
// };


// // =====================================================
// // 5. FIND USER BY UNIQUE ID OR PHONE NUMBER
// // =====================================================

// const findUserForLogin = async (identifier) => {
//     const result = await pool.query(
//         `
//         SELECT *
//         FROM users
//         WHERE user_uid = $1 OR phone_number = $1
//         LIMIT 1
//         `,
//         [identifier]
//     );

//     return result.rows[0] || null;
// };


// // =====================================================
// // 6. GET ALL USERS
// // =====================================================

// const getAllUsers = async () => {
//     const result = await pool.query(
//         `
//         SELECT
//             id, user_uid, role, auth_provider,
//             phone_number, email, name, gender,
//             age, profile_image, self_introduction,
//             my_hometown, residency, is_verified,
//             created_at, updated_at
//         FROM users
//         ORDER BY created_at DESC
//         `
//     );

//     return result.rows;
// };


// // =====================================================
// // 7. UPDATE USER
// // BY ID OR USER_UID
// // =====================================================

// const updateUser = async (identifier, data) => {

//     const allowedFields = [
//         "role",
//         "phone_number",
//         "email",
//         "password_hash",
//         "name",
//         "gender",
//         "age",
//         "profile_image",
//         "is_verified"
//     ];

//     const fields = allowedFields.filter(field =>
//         Object.prototype.hasOwnProperty.call(data, field)
//     );

//     const isNumeric = /^\d+$/.test(String(identifier));
//     const whereColumn = isNumeric ? "id" : "user_uid";

//     if (fields.length === 0) {
//         const existing = await pool.query(
//             `
//             SELECT *
//             FROM users
//             WHERE ${whereColumn} = $1
//             `,
//             [identifier]
//         );

//         return existing.rows[0] || null;
//     }

//     const values = fields.map(field => data[field]);

//     const setClause = fields.map(
//         (field, index) => `"${field}" = $${index + 1}`
//     );

//     values.push(identifier);

//     const result = await pool.query(
//         `
//         UPDATE users
//         SET
//             ${setClause.join(", ")},
//             updated_at = CURRENT_TIMESTAMP
//         WHERE ${whereColumn} = $${values.length}
//         RETURNING *
//         `,
//         values
//     );

//     return result.rows[0] || null;
// };


// // =====================================================
// // 8. DELETE USER
// // BY ID OR USER_UID
// // =====================================================

// const deleteUser = async (identifier) => {

//     const isNumeric = /^\d+$/.test(String(identifier));
//     const whereColumn = isNumeric ? "id" : "user_uid";

//     const result = await pool.query(
//         `
//         DELETE FROM users
//         WHERE ${whereColumn} = $1
//         RETURNING id, user_uid, role, phone_number, email, name
//         `,
//         [identifier]
//     );

//     return result.rows[0] || null;
// };


// // =====================================================
// // 9. GET USER PROFILE
// // WITH IS_BANNED FROM REPORTS TABLE
// // =====================================================

// const getUserProfile = async (identifier) => {

//     const isNumeric = /^\d+$/.test(String(identifier));
//     const whereColumn = isNumeric ? "id" : "user_uid";

//     const result = await pool.query(
//         `
//         SELECT
//             u.id,
//             u.user_uid,
//             u.role,
//             u.auth_provider,
//             u.phone_number,
//             u.email,
//             u.name,
//             u.gender,
//             u.age,
//             u.profile_image,

//             u.self_introduction,
//             u.my_hometown,
//             u.residency,

//             u.is_verified,
//             u.created_at,
//             u.updated_at,

//             EXISTS (
//                 SELECT 1
//                 FROM reports r
//                 WHERE r.reported_user_id = u.id
//                 AND r.is_banned = TRUE
//             ) AS is_banned

//         FROM users u
//         WHERE u.${whereColumn} = $1
//         LIMIT 1
//         `,
//         [identifier]
//     );

//     return result.rows[0] || null;
// };


// // =====================================================
// // 10. COMPLETE USER PROFILE
// // USER FILLS THESE FIELDS AFTER REGISTRATION
// // =====================================================

// const completeUserProfile = async (identifier, profileData) => {

//     const allowedFields = [
//         "self_introduction",
//         "my_hometown",
//         "residency"
//     ];

//     const fields = allowedFields.filter(field =>
//         Object.prototype.hasOwnProperty.call(profileData, field)
//     );

//     if (fields.length === 0) {
//         throw new Error("Please provide at least one profile field");
//     }

//     const isNumeric = /^\d+$/.test(String(identifier));
//     const whereColumn = isNumeric ? "id" : "user_uid";

//     const values = fields.map(field => profileData[field]);

//     const setClause = fields.map(
//         (field, index) => `"${field}" = $${index + 1}`
//     );

//     values.push(identifier);

//     const result = await pool.query(
//         `
//         UPDATE users
//         SET
//             ${setClause.join(", ")},
//             updated_at = CURRENT_TIMESTAMP
//         WHERE ${whereColumn} = $${values.length}
//         RETURNING
//             id,
//             user_uid,
//             name,
//             self_introduction,
//             my_hometown,
//             residency,
//             updated_at
//         `,
//         values
//     );

//     return result.rows[0] || null;
// };


// // =====================================================
// // 11. CREATE ADMIN USING PHONE NUMBER ONLY
// // SEPARATE ADMIN CREATION FUNCTION
// // =====================================================

// const createAdminByPhone = async (adminData) => {

//     if (!adminData.phone_number) {
//         throw new Error("Phone number is required");
//     }

//     if (!adminData.user_uid || !adminData.name) {
//         throw new Error("User UID and name are required");
//     }

//     const result = await pool.query(
//         `
//         INSERT INTO users (
//             user_uid,
//             role,
//             auth_provider,
//             phone_number,
//             password_hash,
//             name,
//             is_verified
//         )
//         VALUES ($1, 'admin', 'phone', $2, $3, $4, FALSE)
//         RETURNING
//             id,
//             user_uid,
//             role,
//             auth_provider,
//             phone_number,
//             name,
//             is_verified,
//             created_at
//         `,
//         [
//             adminData.user_uid,
//             adminData.phone_number,
//             adminData.password_hash || null,
//             adminData.name
//         ]
//     );

//     return result.rows[0];
// };


// // =====================================================
// // 12. ADMIN CAN UPDATE USER ROLE
// // ALLOWED: USER, AGENT, COIN, SUPPORT
// // =====================================================

// const adminUpdateUserRole = async (identifier, newRole) => {

//     const allowedRoles = [
//         "user",
//         "agent",
//         "coin",
//         "support"
//     ];

//     if (!allowedRoles.includes(newRole)) {
//         throw new Error(
//             "Invalid role. Allowed roles: user, agent, coin, support"
//         );
//     }

//     const isNumeric = /^\d+$/.test(String(identifier));
//     const whereColumn = isNumeric ? "id" : "user_uid";

//     const result = await pool.query(
//         `
//         UPDATE users
//         SET
//             role = $1,
//             updated_at = CURRENT_TIMESTAMP
//         WHERE ${whereColumn} = $2
//           AND role != 'admin'
//         RETURNING
//             id,
//             user_uid,
//             name,
//             phone_number,
//             role,
//             updated_at
//         `,
//         [newRole, identifier]
//     );

//     return result.rows[0] || null;
// };


// // =====================================================
// // 13. GET USERS BY ROLE
// // =====================================================

// const getUsersByRole = async (role) => {

//     const allowedRoles = [
//         "user",
//         "admin",
//         "agent",
//         "coin",
//         "support"
//     ];

//     if (!allowedRoles.includes(role)) {
//         throw new Error("Invalid role");
//     }

//     const result = await pool.query(
//         `
//         SELECT
//             id,
//             user_uid,
//             name,
//             phone_number,
//             email,
//             role,
//             profile_image,
//             self_introduction,
//             my_hometown,
//             residency,
//             is_verified,
//             created_at
//         FROM users
//         WHERE role = $1
//         ORDER BY created_at DESC
//         `,
//         [role]
//     );

//     return result.rows;
// };


// // =====================================================
// // 14. ADMIN LOGIN USING PHONE NUMBER
// // =====================================================

// const adminLogin = async (phone_number) => {

//     if (!phone_number) {
//         throw new Error("Phone number is required");
//     }

//     const result = await pool.query(
//         `
//         SELECT
//             id,
//             user_uid,
//             role,
//             auth_provider,
//             phone_number,
//             name,
//             email,
//             profile_image,
//             is_verified,
//             created_at
//         FROM users
//         WHERE phone_number = $1
//           AND role = 'admin'
//           AND auth_provider = 'phone'
//         LIMIT 1
//         `,
//         [phone_number]
//     );

//     if (!result.rows[0]) {
//         return null;
//     }

//     const admin = result.rows[0];

//     if (!admin.is_verified) {
//         throw new Error("Admin phone number is not verified");
//     }

//     return admin;
// };


// // =====================================================
// // EXPORT ALL FUNCTIONS
// // =====================================================

// module.exports = {
//     saveOtp,
//     verifyOtpRecord,

//     createPhoneUser,
//     upsertSocialUser,

//     findUserForLogin,
//     getAllUsers,
//     updateUser,
//     deleteUser,
//     getUserProfile,

//     // NEW FUNCTIONS
//     completeUserProfile,
//     createAdminByPhone,
//     adminUpdateUserRole,
//     getUsersByRole,

//     // ADMIN LOGIN
//     adminLogin
// };



// modules/AuthModule.js
const pool = require("../config/connection");

// =====================================================
// CREATE USERS (USER-ONLY) & OTP TABLES
// =====================================================
(async () => {
    try {
        await pool.query(`
            CREATE TABLE IF NOT EXISTS users (
                id SERIAL PRIMARY KEY,
                user_uid VARCHAR(50) UNIQUE NOT NULL,
                role VARCHAR(50) DEFAULT 'user'
                    CHECK (role IN ('user')),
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
                self_introduction TEXT,
                my_hometown VARCHAR(255),
                residency VARCHAR(255),
                is_verified BOOLEAN DEFAULT FALSE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `);

        // Add profile columns to existing installations
        await pool.query(`
            ALTER TABLE users
            ADD COLUMN IF NOT EXISTS self_introduction TEXT,
            ADD COLUMN IF NOT EXISTS my_hometown VARCHAR(255),
            ADD COLUMN IF NOT EXISTS residency VARCHAR(255);
        `);

        // Lock role constraint strictly to 'user'
        await pool.query(`
            UPDATE users SET role = 'user' WHERE role != 'user';

            ALTER TABLE users
            DROP CONSTRAINT IF EXISTS users_role_check;

            ALTER TABLE users
            ADD CONSTRAINT users_role_check
            CHECK (role IN ('user'));
        `);

        // OTP TABLE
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

        console.log("Users (user-only) and OTP verification tables ready");
    } catch (err) {
        console.error("Error creating auth tables:", err.message);
    }
})();

// =====================================================
// 1. SAVE GENERATED 6-DIGIT OTP
// =====================================================
const saveOtp = async (phone_number, otp_code, expires_at) => {
    await pool.query(
        `UPDATE otp_verifications
         SET is_used = TRUE
         WHERE phone_number = $1 AND is_used = FALSE`,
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
};

// =====================================================
// 2. VERIFY 6-DIGIT OTP
// =====================================================
const verifyOtpRecord = async (phone_number, otp_code) => {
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
};

// =====================================================
// 3. CREATE PHONE USER
// =====================================================
const createPhoneUser = async (userData) => {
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
        VALUES ($1, 'user', 'phone', $2, $3, $4, $5, $6, $7, TRUE)
        RETURNING
            id, user_uid, role, auth_provider,
            phone_number, name, gender, age,
            profile_image, is_verified, created_at
        `,
        [
            userData.user_uid,
            userData.phone_number,
            userData.password_hash,
            userData.name,
            userData.gender || null,
            userData.age || null,
            userData.profile_image || null
        ]
    );

    return result.rows[0];
};

// =====================================================
// 4. FIND OR CREATE SOCIAL USER (GOOGLE, APPLE, FB, SNAPCHAT)
// =====================================================
const upsertSocialUser = async (socialData) => {
    const existing = await pool.query(
        `
        SELECT
            id, user_uid, role, auth_provider,
            provider_id, email, name, gender,
            age, profile_image, is_verified, created_at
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
        VALUES ($1, 'user', $2, $3, $4, $5, $6, $7, $8, TRUE)
        RETURNING
            id, user_uid, role, auth_provider,
            provider_id, email, name, gender,
            age, profile_image, is_verified, created_at
        `,
        [
            socialData.user_uid,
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
};

// =====================================================
// 5. FIND USER BY UNIQUE ID OR PHONE NUMBER
// =====================================================
const findUserForLogin = async (identifier) => {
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
};

// =====================================================
// 6. GET ALL USERS
// =====================================================
const getAllUsers = async () => {
    const result = await pool.query(
        `
        SELECT
            id, user_uid, role, auth_provider,
            phone_number, email, name, gender,
            age, profile_image, self_introduction,
            my_hometown, residency, is_verified,
            created_at, updated_at
        FROM users
        ORDER BY created_at DESC
        `
    );

    return result.rows;
};

// =====================================================
// 7. UPDATE USER (BY ID OR USER_UID)
// =====================================================
const updateUser = async (identifier, data) => {
    const allowedFields = [
        "phone_number",
        "email",
        "password_hash",
        "name",
        "gender",
        "age",
        "profile_image",
        "self_introduction",
        "my_hometown",
        "residency",
        "is_verified"
    ];

    const fields = allowedFields.filter((field) =>
        Object.prototype.hasOwnProperty.call(data, field)
    );

    const isNumeric = /^\d+$/.test(String(identifier));
    const whereColumn = isNumeric ? "id" : "user_uid";

    const safeColumns = `
        id, user_uid, role, auth_provider, provider_id,
        phone_number, email, name, gender, age, profile_image,
        self_introduction, my_hometown, residency,
        is_verified, created_at, updated_at
    `;

    if (fields.length === 0) {
        const existing = await pool.query(
            `SELECT ${safeColumns} FROM users WHERE ${whereColumn} = $1`,
            [identifier]
        );
        return existing.rows[0] || null;
    }

    const values = fields.map((field) => data[field]);
    const setClause = fields.map((field, index) => `"${field}" = $${index + 1}`);
    values.push(identifier);

    const result = await pool.query(
        `
        UPDATE users
        SET
            ${setClause.join(", ")},
            updated_at = CURRENT_TIMESTAMP
        WHERE ${whereColumn} = $${values.length}
        RETURNING ${safeColumns}
        `,
        values
    );

    return result.rows[0] || null;
};

// =====================================================
// 8. DELETE USER (BY ID OR USER_UID)
// =====================================================
const deleteUser = async (identifier) => {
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
};

// =====================================================
// 9. GET USER PROFILE (WITH IS_BANNED FROM REPORTS TABLE)
// =====================================================
const getUserProfile = async (identifier) => {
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
            u.self_introduction,
            u.my_hometown,
            u.residency,
            u.is_verified,
            u.created_at,
            u.updated_at,
            EXISTS (
                SELECT 1
                FROM reports r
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
};

// =====================================================
// 10. COMPLETE USER PROFILE
// =====================================================
const completeUserProfile = async (identifier, profileData) => {
    const allowedFields = [
        "self_introduction",
        "my_hometown",
        "residency"
    ];

    const fields = allowedFields.filter((field) =>
        Object.prototype.hasOwnProperty.call(profileData, field)
    );

    if (fields.length === 0) {
        throw new Error("Please provide at least one profile field");
    }

    const isNumeric = /^\d+$/.test(String(identifier));
    const whereColumn = isNumeric ? "id" : "user_uid";

    const values = fields.map((field) => profileData[field]);
    const setClause = fields.map((field, index) => `"${field}" = $${index + 1}`);
    values.push(identifier);

    const result = await pool.query(
        `
        UPDATE users
        SET
            ${setClause.join(", ")},
            updated_at = CURRENT_TIMESTAMP
        WHERE ${whereColumn} = $${values.length}
        RETURNING
            id,
            user_uid,
            name,
            self_introduction,
            my_hometown,
            residency,
            updated_at
        `,
        values
    );

    return result.rows[0] || null;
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
    getUserProfile,
    completeUserProfile
};