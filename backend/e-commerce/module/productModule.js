// // module/Ecommerce/productModule.js
// const pool = require("../config/connection");

// // =====================================================
// // CREATE PRODUCTS TABLE
// // =====================================================
// (async () => {
//     try {
//         await pool.query(`
//             CREATE TABLE IF NOT EXISTS products (
//                 id SERIAL PRIMARY KEY,
//                 product_uid VARCHAR(50) UNIQUE NOT NULL,
//                 created_by INT DEFAULT NULL,
//                 name VARCHAR(200) NOT NULL,
//                 product_type VARCHAR(50) DEFAULT 'physical'
//                     CHECK (product_type IN ('physical', 'digital', 'in_game')),
//                 description TEXT DEFAULT '',
//                 media JSONB DEFAULT '[]'::jsonb,
//                 price NUMERIC(12, 2) NOT NULL CHECK (price >= 0),
//                 discount NUMERIC(10, 2) DEFAULT 0 CHECK (discount >= 0),
//                 discount_type VARCHAR(20) DEFAULT 'percent'
//                     CHECK (discount_type IN ('percent', 'flat')),
//                 final_price NUMERIC(12, 2) NOT NULL CHECK (final_price >= 0),
//                 delivery VARCHAR(255) DEFAULT 'Standard delivery',
//                 delivery_charge NUMERIC(10, 2) DEFAULT 0 CHECK (delivery_charge >= 0),
//                 category VARCHAR(100) NOT NULL,
//                 quantity INT DEFAULT 0 CHECK (quantity >= 0),
//                 country VARCHAR(100) NOT NULL,
//                 currency VARCHAR(10) DEFAULT 'INR',
//                 is_active BOOLEAN DEFAULT TRUE,
//                 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
//                 updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
//                 FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
//             );
//         `);

//         await pool.query(`
//             CREATE INDEX IF NOT EXISTS idx_products_category ON products (category);
//             CREATE INDEX IF NOT EXISTS idx_products_country ON products (country);
//             CREATE INDEX IF NOT EXISTS idx_products_created_by ON products (created_by);
//         `);

//         console.log("Products table ready");
//     } catch (err) {
//         console.error("Error creating products table:", err.message);
//     }
// })();

// // =====================================================
// // 1. CREATE PRODUCT
// // =====================================================
// const createProduct = async ({
//     product_uid,
//     created_by,
//     name,
//     product_type,
//     description,
//     media,
//     price,
//     discount,
//     discount_type,
//     final_price,
//     delivery,
//     delivery_charge,
//     category,
//     quantity,
//     country,
//     currency
// }) => {
//     const result = await pool.query(
//         `INSERT INTO products (
//             product_uid, created_by, name, product_type, description, media,
//             price, discount, discount_type, final_price, delivery, delivery_charge,
//             category, quantity, country, currency
//         )
//         VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)
//         RETURNING *`,
//         [
//             product_uid,
//             created_by,
//             name,
//             product_type,
//             description,
//             JSON.stringify(media),
//             price,
//             discount,
//             discount_type,
//             final_price,
//             delivery,
//             delivery_charge,
//             category,
//             quantity,
//             country,
//             currency
//         ]
//     );
//     return result.rows[0];
// };

// // =====================================================
// // 2. GET ALL PRODUCTS (WITH FILTERS & PAGINATION)
// // =====================================================
// const getAllProducts = async ({
//     category,
//     country,
//     product_type,
//     search,
//     is_active,
//     limit = 20,
//     offset = 0
// }) => {
//     const conditions = [];
//     const values = [];

//     if (category) {
//         values.push(category);
//         conditions.push(`LOWER(category) = LOWER($${values.length})`);
//     }
//     if (country) {
//         values.push(country);
//         conditions.push(`LOWER(country) = LOWER($${values.length})`);
//     }
//     if (product_type) {
//         values.push(product_type);
//         conditions.push(`LOWER(product_type) = LOWER($${values.length})`);
//     }
//     if (is_active !== undefined) {
//         values.push(is_active);
//         conditions.push(`is_active = $${values.length}`);
//     }
//     if (search) {
//         values.push(`%${search}%`);
//         const idx = values.length;
//         conditions.push(`(name ILIKE $${idx} OR description ILIKE $${idx} OR product_uid ILIKE $${idx})`);
//     }

//     const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

//     values.push(limit);
//     const limitIdx = values.length;
//     values.push(offset);
//     const offsetIdx = values.length;

//     const result = await pool.query(
//         `SELECT *
//          FROM products
//          ${whereClause}
//          ORDER BY created_at DESC
//          LIMIT $${limitIdx} OFFSET $${offsetIdx}`,
//         values
//     );
//     return result.rows;
// };

// // =====================================================
// // 3. GET SINGLE PRODUCT BY PRODUCT_UID
// // =====================================================
// const getProductByUid = async (product_uid) => {
//     const result = await pool.query(
//         `SELECT * FROM products WHERE product_uid = $1 LIMIT 1`,
//         [product_uid]
//     );
//     return result.rows[0] || null;
// };

// // =====================================================
// // 4. UPDATE PRODUCT
// // =====================================================
// const updateProduct = async (product_uid, data) => {
//     const result = await pool.query(
//         `UPDATE products
//          SET
//             name = $1,
//             product_type = $2,
//             description = $3,
//             media = $4::jsonb,
//             price = $5,
//             discount = $6,
//             discount_type = $7,
//             final_price = $8,
//             delivery = $9,
//             delivery_charge = $10,
//             category = $11,
//             quantity = $12,
//             country = $13,
//             currency = $14,
//             is_active = $15,
//             updated_at = CURRENT_TIMESTAMP
//          WHERE product_uid = $16
//          RETURNING *`,
//         [
//             data.name,
//             data.product_type,
//             data.description,
//             JSON.stringify(data.media),
//             data.price,
//             data.discount,
//             data.discount_type,
//             data.final_price,
//             data.delivery,
//             data.delivery_charge,
//             data.category,
//             data.quantity,
//             data.country,
//             data.currency,
//             data.is_active,
//             product_uid
//         ]
//     );
//     return result.rows[0] || null;
// };

// // =====================================================
// // 5. DELETE PRODUCT
// // =====================================================
// const deleteProduct = async (product_uid) => {
//     const result = await pool.query(
//         `DELETE FROM products WHERE product_uid = $1 RETURNING *`,
//         [product_uid]
//     );
//     return result.rows[0] || null;
// };

// module.exports = {
//     createProduct,
//     getAllProducts,
//     getProductByUid,
//     updateProduct,
//     deleteProduct
// };





/////changes by kashifffffffffff



// module/Ecommerce/productModule.js
const pool = require("../../config/connection");

// =====================================================
// CREATE PRODUCTS TABLE
// =====================================================
(async () => {
    try {
        await pool.query(`
            CREATE TABLE IF NOT EXISTS products (
                id SERIAL PRIMARY KEY,
                product_uid VARCHAR(50) UNIQUE NOT NULL,
                created_by INT DEFAULT NULL,
                name VARCHAR(200) NOT NULL,
                product_type VARCHAR(50) DEFAULT 'physical'
                    CHECK (product_type IN ('physical', 'digital', 'in_game')),
                description TEXT DEFAULT '',
                media JSONB DEFAULT '[]'::jsonb,
                currencies TEXT[] DEFAULT '{}',
                pricing JSONB DEFAULT '[]'::jsonb
                    CHECK (jsonb_typeof(pricing) = 'array'),
                category VARCHAR(100) NOT NULL,
                quantity INT DEFAULT 0 CHECK (quantity >= 0),
                country VARCHAR(100) NOT NULL,
                is_active BOOLEAN DEFAULT TRUE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
            );
        `);

        // Migrate existing table if created with the earlier single-price / delivery schema
        await pool.query(`
            ALTER TABLE products
                ADD COLUMN IF NOT EXISTS currencies TEXT[] DEFAULT '{}',
                ADD COLUMN IF NOT EXISTS pricing JSONB DEFAULT '[]'::jsonb;
        `);

        await pool.query(`
            DO $$
            BEGIN
                IF EXISTS (
                    SELECT 1 FROM information_schema.columns
                    WHERE table_schema = current_schema()
                      AND table_name = 'products'
                      AND column_name = 'price'
                ) THEN
                    UPDATE products
                    SET
                        currencies = ARRAY[UPPER(COALESCE(currency, 'INR'))],
                        pricing = jsonb_build_array(
                            jsonb_build_object(
                                'currency', UPPER(COALESCE(currency, 'INR')),
                                'price', price,
                                'discount', COALESCE(discount, 0),
                                'discount_type', COALESCE(discount_type, 'percent'),
                                'final_price', COALESCE(final_price, price)
                            )
                        )
                    WHERE pricing IS NULL OR pricing = '[]'::jsonb;

                    ALTER TABLE products
                        DROP COLUMN IF EXISTS price,
                        DROP COLUMN IF EXISTS discount,
                        DROP COLUMN IF EXISTS discount_type,
                        DROP COLUMN IF EXISTS final_price,
                        DROP COLUMN IF EXISTS currency;
                END IF;
            END $$;
        `);

        await pool.query(`
            ALTER TABLE products
                DROP COLUMN IF EXISTS delivery,
                DROP COLUMN IF EXISTS delivery_charge;
        `);

        await pool.query(`
            CREATE INDEX IF NOT EXISTS idx_products_category ON products (category);
            CREATE INDEX IF NOT EXISTS idx_products_country ON products (country);
            CREATE INDEX IF NOT EXISTS idx_products_created_by ON products (created_by);
            CREATE INDEX IF NOT EXISTS idx_products_currencies ON products USING GIN (currencies);
        `);

        console.log("Products table ready");
    } catch (err) {
        console.error("Error creating products table:", err.message);
    }
})();

// =====================================================
// 1. CREATE PRODUCT
// =====================================================
const createProduct = async ({
    product_uid,
    created_by,
    name,
    product_type,
    description,
    media,
    currencies,
    pricing,
    category,
    quantity,
    country
}) => {
    const result = await pool.query(
        `INSERT INTO products (
            product_uid, created_by, name, product_type, description, media,
            currencies, pricing, category, quantity, country
        )
        VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7::text[], $8::jsonb, $9, $10, $11)
        RETURNING *`,
        [
            product_uid,
            created_by,
            name,
            product_type,
            description,
            JSON.stringify(media),
            currencies,
            JSON.stringify(pricing),
            category,
            quantity,
            country
        ]
    );
    return result.rows[0];
};

// =====================================================
// 2. GET ALL PRODUCTS (WITH FILTERS & PAGINATION)
// =====================================================
const getAllProducts = async ({
    category,
    country,
    currency,
    product_type,
    search,
    is_active,
    limit = 20,
    offset = 0
}) => {
    const conditions = [];
    const values = [];

    if (category) {
        values.push(category);
        conditions.push(`LOWER(category) = LOWER($${values.length})`);
    }
    if (country) {
        values.push(country);
        conditions.push(`LOWER(country) = LOWER($${values.length})`);
    }
    if (currency) {
        values.push(String(currency).trim().toUpperCase());
        conditions.push(`$${values.length} = ANY(currencies)`);
    }
    if (product_type) {
        values.push(product_type);
        conditions.push(`LOWER(product_type) = LOWER($${values.length})`);
    }
    if (is_active !== undefined) {
        values.push(is_active);
        conditions.push(`is_active = $${values.length}`);
    }
    if (search) {
        values.push(`%${search}%`);
        const idx = values.length;
        conditions.push(`(name ILIKE $${idx} OR description ILIKE $${idx} OR product_uid ILIKE $${idx})`);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    values.push(limit);
    const limitIdx = values.length;
    values.push(offset);
    const offsetIdx = values.length;

    const result = await pool.query(
        `SELECT *
         FROM products
         ${whereClause}
         ORDER BY created_at DESC
         LIMIT $${limitIdx} OFFSET $${offsetIdx}`,
        values
    );
    return result.rows;
};

// =====================================================
// 3. GET SINGLE PRODUCT BY PRODUCT_UID
// =====================================================
const getProductByUid = async (product_uid) => {
    const result = await pool.query(
        `SELECT * FROM products WHERE product_uid = $1 LIMIT 1`,
        [product_uid]
    );
    return result.rows[0] || null;
};

// =====================================================
// 4. UPDATE PRODUCT
// =====================================================
const updateProduct = async (product_uid, data) => {
    const result = await pool.query(
        `UPDATE products
         SET
            name = $1,
            product_type = $2,
            description = $3,
            media = $4::jsonb,
            currencies = $5::text[],
            pricing = $6::jsonb,
            category = $7,
            quantity = $8,
            country = $9,
            is_active = $10,
            updated_at = CURRENT_TIMESTAMP
         WHERE product_uid = $11
         RETURNING *`,
        [
            data.name,
            data.product_type,
            data.description,
            JSON.stringify(data.media),
            data.currencies,
            JSON.stringify(data.pricing),
            data.category,
            data.quantity,
            data.country,
            data.is_active,
            product_uid
        ]
    );
    return result.rows[0] || null;
};

// =====================================================
// 5. DELETE PRODUCT
// =====================================================
const deleteProduct = async (product_uid) => {
    const result = await pool.query(
        `DELETE FROM products WHERE product_uid = $1 RETURNING *`,
        [product_uid]
    );
    return result.rows[0] || null;
};

module.exports = {
    createProduct,
    getAllProducts,
    getProductByUid,
    updateProduct,
    deleteProduct
};