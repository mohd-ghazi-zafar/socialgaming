// module/AdminModule.js
const pool = require("../config/connection");

// =====================================================
// CREATE ADMINS TABLE
// =====================================================
(async () => {
    try {
        await pool.query(`
            CREATE TABLE IF NOT EXISTS admins (
                id SERIAL PRIMARY KEY,
                admin_uid VARCHAR(50) UNIQUE NOT NULL,
                name VARCHAR(255) NOT NULL,
                email VARCHAR(255) UNIQUE,
                phone_number VARCHAR(20) UNIQUE,
                password_hash TEXT NOT NULL,
                role VARCHAR(20) NOT NULL DEFAULT 'admin'
                    CHECK (role IN ('admin')),
                is_active BOOLEAN NOT NULL DEFAULT TRUE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                CHECK (email IS NOT NULL OR phone_number IS NOT NULL)
            );
        `);

        console.log("Admins table ready");
    } catch (err) {
        console.error("Error creating admins table:", err.message);
    }
})();

// =====================================================
// 1. CREATE ADMIN (SIMPLE SIGNUP - NO OTP)
// =====================================================
const createAdmin = async ({ admin_uid, name, email, phone_number, password_hash }) => {
    const result = await pool.query(
        `
        INSERT INTO admins (admin_uid, name, email, phone_number, password_hash, role)
        VALUES ($1, $2, $3, $4, $5, 'admin')
        RETURNING id, admin_uid, name, email, phone_number, role, is_active, created_at
        `,
        [admin_uid, name, email || null, phone_number || null, password_hash]
    );

    return result.rows[0];
};

// =====================================================
// 2. FIND ADMIN FOR LOGIN (BY EMAIL, PHONE, OR ADMIN_UID)
// =====================================================
const findAdminForLogin = async (identifier) => {
    const result = await pool.query(
        `
        SELECT *
        FROM admins
        WHERE email = $1 OR phone_number = $1 OR admin_uid = $1
        LIMIT 1
        `,
        [identifier]
    );

    return result.rows[0] || null;
};

// =====================================================
// 3. GET ADMIN BY ID
// =====================================================
const getAdminById = async (id) => {
    const result = await pool.query(
        `
        SELECT id, admin_uid, name, email, phone_number, role, is_active, created_at, updated_at
        FROM admins
        WHERE id = $1
        LIMIT 1
        `,
        [id]
    );

    return result.rows[0] || null;
};

module.exports = {
    createAdmin,
    findAdminForLogin,
    getAdminById
};