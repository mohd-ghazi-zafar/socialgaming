// module/bannerModule.js
const pool = require("../config/connection");

// =====================================================
// CREATE BANNERS TABLE
// =====================================================
(async () => {
    try {
        await pool.query(`
            CREATE TABLE IF NOT EXISTS banners (
                id SERIAL PRIMARY KEY,
                title VARCHAR(255) NOT NULL,
                description TEXT,
                position VARCHAR(100) NOT NULL,          -- e.g., home_top, home_middle, popup, profile
                banner_image TEXT NOT NULL,
                is_active BOOLEAN DEFAULT TRUE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `);

        console.log("Banners table ready");
    } catch (err) {
        console.error("Error creating banners table:", err.message);
    }
})();


// =====================================================
// 1. CREATE BANNER
// =====================================================
const createBanner = async (bannerData) => {
    try {
        const result = await pool.query(
            `
            INSERT INTO banners (
                title,
                description,
                position,
                banner_image,
                is_active
            )
            VALUES ($1, $2, $3, $4, $5)
            RETURNING *
            `,
            [
                bannerData.title,
                bannerData.description || null,
                bannerData.position,
                bannerData.banner_image,
                bannerData.is_active !== undefined ? bannerData.is_active : true
            ]
        );

        return result.rows[0];
    } catch (err) {
        throw err;
    }
};


// =====================================================
// 2. GET ALL BANNERS (OPTIONAL FILTER BY POSITION / ACTIVE)
// =====================================================
const getAllBanners = async (filters = {}) => {
    try {
        const conditions = [];
        const values = [];

        if (filters.position) {
            values.push(filters.position);
            conditions.push(`position = $${values.length}`);
        }

        if (filters.is_active !== undefined) {
            values.push(filters.is_active);
            conditions.push(`is_active = $${values.length}`);
        }

        const whereClause = conditions.length > 0
            ? `WHERE ${conditions.join(" AND ")}`
            : "";

        const result = await pool.query(
            `
            SELECT *
            FROM banners
            ${whereClause}
            ORDER BY created_at DESC
            `,
            values
        );

        return result.rows;
    } catch (err) {
        throw err;
    }
};


// =====================================================
// 3. GET BANNER BY ID
// =====================================================
const getBannerById = async (id) => {
    try {
        const result = await pool.query(
            `
            SELECT *
            FROM banners
            WHERE id = $1
            LIMIT 1
            `,
            [id]
        );

        return result.rows[0] || null;
    } catch (err) {
        throw err;
    }
};


// =====================================================
// 4. UPDATE BANNER
// =====================================================
const updateBanner = async (id, data) => {
    try {
        const allowedFields = [
            "title",
            "description",
            "position",
            "banner_image",
            "is_active"
        ];

        const fields = allowedFields.filter((field) =>
            Object.prototype.hasOwnProperty.call(data, field)
        );

        if (fields.length === 0) {
            return await getBannerById(id);
        }

        const values = fields.map((field) => data[field]);
        const setClause = fields.map(
            (field, index) => `"${field}" = $${index + 1}`
        );

        values.push(id);

        const result = await pool.query(
            `
            UPDATE banners
            SET
                ${setClause.join(", ")},
                updated_at = CURRENT_TIMESTAMP
            WHERE id = $${values.length}
            RETURNING *
            `,
            values
        );

        return result.rows[0] || null;
    } catch (err) {
        throw err;
    }
};


// =====================================================
// 5. DELETE BANNER
// =====================================================
const deleteBanner = async (id) => {
    try {
        const result = await pool.query(
            `
            DELETE FROM banners
            WHERE id = $1
            RETURNING *
            `,
            [id]
        );

        return result.rows[0] || null;
    } catch (err) {
        throw err;
    }
};


module.exports = {
    createBanner,
    getAllBanners,
    getBannerById,
    updateBanner,
    deleteBanner
};