// // module/Ecommerce/cartOrderModule.js
// const crypto = require("crypto");
// const pool = require("../config/connection"); // change to ../../config/connection if placed inside module/Ecommerce/

// // =====================================================
// // CREATE CART & ORDERS TABLES
// // =====================================================
// (async () => {
//     try {
//         await pool.query(`
//             CREATE TABLE IF NOT EXISTS cart_items (
//                 id SERIAL PRIMARY KEY,
//                 cart_item_uid VARCHAR(50) UNIQUE NOT NULL,
//                 user_id INT NOT NULL,
//                 product_uid VARCHAR(50) NOT NULL,
//                 currency VARCHAR(10) NOT NULL,
//                 quantity INT NOT NULL CHECK (quantity > 0),
//                 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
//                 updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
//                 UNIQUE (user_id, product_uid),
//                 FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
//                 FOREIGN KEY (product_uid) REFERENCES products(product_uid) ON DELETE CASCADE
//             );
//         `);

//         await pool.query(`
//             CREATE TABLE IF NOT EXISTS orders (
//                 id SERIAL PRIMARY KEY,
//                 order_uid VARCHAR(50) UNIQUE NOT NULL,
//                 user_id INT NOT NULL,
//                 order_type VARCHAR(20) DEFAULT 'direct'
//                     CHECK (order_type IN ('direct', 'cart')),
//                 currency VARCHAR(10) NOT NULL,
//                 subtotal_amount NUMERIC(12, 2) NOT NULL CHECK (subtotal_amount >= 0),
//                 discount_amount NUMERIC(12, 2) DEFAULT 0 CHECK (discount_amount >= 0),
//                 total_amount NUMERIC(12, 2) NOT NULL CHECK (total_amount >= 0),
//                 shipping_address TEXT DEFAULT NULL,
//                 notes TEXT DEFAULT NULL,
//                 status VARCHAR(30) DEFAULT 'confirmed'
//                     CHECK (status IN ('pending', 'confirmed', 'shipped', 'delivered', 'cancelled')),
//                 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
//                 updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
//                 FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
//             );
//         `);

//         await pool.query(`
//             CREATE TABLE IF NOT EXISTS order_items (
//                 id SERIAL PRIMARY KEY,
//                 order_uid VARCHAR(50) NOT NULL,
//                 product_uid VARCHAR(50) NOT NULL,
//                 product_name VARCHAR(200) NOT NULL,
//                 product_type VARCHAR(50) NOT NULL,
//                 quantity INT NOT NULL CHECK (quantity > 0),
//                 unit_price NUMERIC(12, 2) NOT NULL CHECK (unit_price >= 0),
//                 discount NUMERIC(10, 2) DEFAULT 0 CHECK (discount >= 0),
//                 discount_type VARCHAR(20) DEFAULT 'percent',
//                 final_unit_price NUMERIC(12, 2) NOT NULL CHECK (final_unit_price >= 0),
//                 line_total NUMERIC(12, 2) NOT NULL CHECK (line_total >= 0),
//                 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
//                 FOREIGN KEY (order_uid) REFERENCES orders(order_uid) ON DELETE CASCADE
//             );
//         `);

//         await pool.query(`
//             CREATE INDEX IF NOT EXISTS idx_cart_items_user_id ON cart_items (user_id);
//             CREATE INDEX IF NOT EXISTS idx_orders_user_id ON orders (user_id);
//             CREATE INDEX IF NOT EXISTS idx_order_items_order_uid ON order_items (order_uid);
//         `);

//         console.log("cart_items, orders, and order_items tables ready");
//     } catch (err) {
//         console.error("Error creating cart/order tables:", err.message);
//     }
// })();

// // =====================================================
// // HELPER: RESOLVE CURRENCY PRICING ENTRY FROM PRODUCT
// // =====================================================
// const resolveProductPricing = (product, requestedCurrency) => {
//     const pricingList = Array.isArray(product.pricing) ? product.pricing : [];
//     if (pricingList.length === 0) return null;

//     if (!requestedCurrency) {
//         return pricingList[0];
//     }

//     const code = String(requestedCurrency).trim().toUpperCase();
//     return pricingList.find((p) => String(p.currency).toUpperCase() === code) || null;
// };

// // =====================================================
// // 1. ADD TO CART
// // =====================================================
// const addToCart = async ({ user_id, product_uid, quantity = 1, currency }) => {
//     const productRes = await pool.query(
//         `SELECT * FROM products WHERE product_uid = $1 LIMIT 1`,
//         [product_uid]
//     );
//     const product = productRes.rows[0];

//     if (!product) return { error: "PRODUCT_NOT_FOUND" };
//     if (!product.is_active) return { error: "PRODUCT_INACTIVE" };

//     const selectedPricing = resolveProductPricing(product, currency);
//     if (!selectedPricing) {
//         return {
//             error: "INVALID_CURRENCY",
//             available_currencies: product.currencies
//         };
//     }

//     const chosenCurrency = selectedPricing.currency;

//     const existingCartRes = await pool.query(
//         `SELECT product_uid, currency, quantity FROM cart_items WHERE user_id = $1`,
//         [user_id]
//     );

//     if (existingCartRes.rows.length > 0) {
//         const cartCurrency = existingCartRes.rows[0].currency;
//         if (cartCurrency !== chosenCurrency) {
//             return {
//                 error: "CURRENCY_MISMATCH",
//                 cart_currency: cartCurrency
//             };
//         }
//     }

//     const existingItem = existingCartRes.rows.find((row) => row.product_uid === product_uid);
//     const newQuantity = (existingItem ? existingItem.quantity : 0) + quantity;

//     if (newQuantity > product.quantity) {
//         return {
//             error: "INSUFFICIENT_STOCK",
//             available_quantity: product.quantity
//         };
//     }

//     const cart_item_uid = `CART-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;

//     const result = await pool.query(
//         `INSERT INTO cart_items (cart_item_uid, user_id, product_uid, currency, quantity)
//          VALUES ($1, $2, $3, $4, $5)
//          ON CONFLICT (user_id, product_uid)
//          DO UPDATE SET
//             quantity = EXCLUDED.quantity,
//             currency = EXCLUDED.currency,
//             updated_at = CURRENT_TIMESTAMP
//          RETURNING *`,
//         [cart_item_uid, user_id, product_uid, chosenCurrency, newQuantity]
//     );

//     return {
//         item: result.rows[0],
//         pricing: selectedPricing
//     };
// };

// // =====================================================
// // 2. GET USER CART
// // =====================================================
// const getUserCart = async (user_id) => {
//     const result = await pool.query(
//         `SELECT
//             c.id,
//             c.cart_item_uid,
//             c.user_id,
//             c.product_uid,
//             c.currency,
//             c.quantity AS cart_quantity,
//             c.created_at,
//             c.updated_at,
//             p.name,
//             p.product_type,
//             p.media,
//             p.pricing,
//             p.quantity AS stock_quantity,
//             p.is_active
//          FROM cart_items c
//          JOIN products p ON p.product_uid = c.product_uid
//          WHERE c.user_id = $1
//          ORDER BY c.created_at ASC`,
//         [user_id]
//     );

//     let subtotal = 0;
//     let totalDiscount = 0;
//     let grandTotal = 0;

//     const items = result.rows.map((row) => {
//         const matched = resolveProductPricing(row, row.currency) || {
//             currency: row.currency,
//             price: 0,
//             discount: 0,
//             discount_type: "percent",
//             final_price: 0
//         };

//         const unitPrice = Number(matched.price);
//         const finalUnitPrice = Number(matched.final_price);
//         const lineSubtotal = Number((unitPrice * row.cart_quantity).toFixed(2));
//         const lineTotal = Number((finalUnitPrice * row.cart_quantity).toFixed(2));
//         const lineDiscount = Number((lineSubtotal - lineTotal).toFixed(2));

//         subtotal += lineSubtotal;
//         totalDiscount += lineDiscount;
//         grandTotal += lineTotal;

//         return {
//             cart_item_uid: row.cart_item_uid,
//             product_uid: row.product_uid,
//             name: row.name,
//             product_type: row.product_type,
//             media: row.media,
//             currency: row.currency,
//             quantity: row.cart_quantity,
//             stock_quantity: row.stock_quantity,
//             in_stock: row.is_active && row.stock_quantity >= row.cart_quantity,
//             unit_price: unitPrice,
//             discount: Number(matched.discount),
//             discount_type: matched.discount_type,
//             final_unit_price: finalUnitPrice,
//             line_total: lineTotal
//         };
//     });

//     return {
//         currency: items[0]?.currency || null,
//         item_count: items.length,
//         total_units: items.reduce((sum, i) => sum + i.quantity, 0),
//         subtotal_amount: Number(subtotal.toFixed(2)),
//         discount_amount: Number(totalDiscount.toFixed(2)),
//         total_amount: Number(grandTotal.toFixed(2)),
//         items
//     };
// };

// // =====================================================
// // 3. UPDATE CART ITEM QUANTITY
// // =====================================================
// const updateCartItemQuantity = async ({ user_id, product_uid, quantity }) => {
//     if (quantity <= 0) {
//         const deleted = await pool.query(
//             `DELETE FROM cart_items WHERE user_id = $1 AND product_uid = $2 RETURNING *`,
//             [user_id, product_uid]
//         );
//         if (deleted.rows.length === 0) return { error: "CART_ITEM_NOT_FOUND" };
//         return { removed: true, item: deleted.rows[0] };
//     }

//     const productRes = await pool.query(
//         `SELECT quantity, is_active FROM products WHERE product_uid = $1 LIMIT 1`,
//         [product_uid]
//     );
//     const product = productRes.rows[0];

//     if (!product) return { error: "PRODUCT_NOT_FOUND" };
//     if (!product.is_active) return { error: "PRODUCT_INACTIVE" };

//     if (quantity > product.quantity) {
//         return {
//             error: "INSUFFICIENT_STOCK",
//             available_quantity: product.quantity
//         };
//     }

//     const result = await pool.query(
//         `UPDATE cart_items
//          SET quantity = $3, updated_at = CURRENT_TIMESTAMP
//          WHERE user_id = $1 AND product_uid = $2
//          RETURNING *`,
//         [user_id, product_uid, quantity]
//     );

//     if (result.rows.length === 0) return { error: "CART_ITEM_NOT_FOUND" };
//     return { item: result.rows[0] };
// };

// // =====================================================
// // 4. REMOVE ITEM FROM CART
// // =====================================================
// const removeFromCart = async ({ user_id, product_uid }) => {
//     const result = await pool.query(
//         `DELETE FROM cart_items
//          WHERE user_id = $1 AND product_uid = $2
//          RETURNING *`,
//         [user_id, product_uid]
//     );
//     return result.rows[0] || null;
// };

// // =====================================================
// // 5. CLEAR USER CART
// // =====================================================
// const clearUserCart = async (user_id) => {
//     await pool.query(`DELETE FROM cart_items WHERE user_id = $1`, [user_id]);
// };

// // =====================================================
// // 6. DIRECT BUY (ATOMIC STOCK DEDUCTION + ORDER)
// // =====================================================
// const directBuyProduct = async ({
//     user_id,
//     product_uid,
//     quantity = 1,
//     currency,
//     shipping_address = null,
//     notes = null
// }) => {
//     const client = await pool.connect();

//     try {
//         await client.query("BEGIN");

//         const productRes = await client.query(
//             `SELECT * FROM products WHERE product_uid = $1 FOR UPDATE`,
//             [product_uid]
//         );

//         if (productRes.rows.length === 0) {
//             await client.query("ROLLBACK");
//             return { error: "PRODUCT_NOT_FOUND" };
//         }

//         const product = productRes.rows[0];
//         if (!product.is_active) {
//             await client.query("ROLLBACK");
//             return { error: "PRODUCT_INACTIVE" };
//         }

//         if (product.quantity < quantity) {
//             await client.query("ROLLBACK");
//             return {
//                 error: "INSUFFICIENT_STOCK",
//                 available_quantity: product.quantity
//             };
//         }

//         const selectedPricing = resolveProductPricing(product, currency);
//         if (!selectedPricing) {
//             await client.query("ROLLBACK");
//             return {
//                 error: "INVALID_CURRENCY",
//                 available_currencies: product.currencies
//             };
//         }

//         const unitPrice = Number(selectedPricing.price);
//         const finalUnitPrice = Number(selectedPricing.final_price);
//         const subtotalAmount = Number((unitPrice * quantity).toFixed(2));
//         const totalAmount = Number((finalUnitPrice * quantity).toFixed(2));
//         const discountAmount = Number((subtotalAmount - totalAmount).toFixed(2));

//         const updatedProductRes = await client.query(
//             `UPDATE products
//              SET quantity = quantity - $2, updated_at = CURRENT_TIMESTAMP
//              WHERE product_uid = $1
//              RETURNING *`,
//             [product_uid, quantity]
//         );

//         const order_uid = `ORD-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
//         const orderRes = await client.query(
//             `INSERT INTO orders (
//                 order_uid, user_id, order_type, currency,
//                 subtotal_amount, discount_amount, total_amount,
//                 shipping_address, notes, status
//             )
//             VALUES ($1, $2, 'direct', $3, $4, $5, $6, $7, $8, 'confirmed')
//             RETURNING *`,
//             [
//                 order_uid,
//                 user_id,
//                 selectedPricing.currency,
//                 subtotalAmount,
//                 discountAmount,
//                 totalAmount,
//                 shipping_address,
//                 notes
//             ]
//         );

//         const itemRes = await client.query(
//             `INSERT INTO order_items (
//                 order_uid, product_uid, product_name, product_type, quantity,
//                 unit_price, discount, discount_type, final_unit_price, line_total
//             )
//             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
//             RETURNING *`,
//             [
//                 order_uid,
//                 product.product_uid,
//                 product.name,
//                 product.product_type,
//                 quantity,
//                 unitPrice,
//                 Number(selectedPricing.discount),
//                 selectedPricing.discount_type,
//                 finalUnitPrice,
//                 totalAmount
//             ]
//         );

//         await client.query("COMMIT");

//         return {
//             order: {
//                 ...orderRes.rows[0],
//                 items: itemRes.rows
//             },
//             updatedProduct: updatedProductRes.rows[0]
//         };
//     } catch (err) {
//         await client.query("ROLLBACK");
//         throw err;
//     } finally {
//         client.release();
//     }
// };

// // =====================================================
// // 7. CHECKOUT CART (ATOMIC STOCK DEDUCTION + CLEAR CART)
// // =====================================================
// const checkoutUserCart = async ({
//     user_id,
//     shipping_address = null,
//     notes = null
// }) => {
//     const client = await pool.connect();

//     try {
//         await client.query("BEGIN");

//         const cartRes = await client.query(
//             `SELECT * FROM cart_items
//              WHERE user_id = $1
//              ORDER BY product_uid ASC`,
//             [user_id]
//         );

//         if (cartRes.rows.length === 0) {
//             await client.query("ROLLBACK");
//             return { error: "CART_EMPTY" };
//         }

//         const cartRows = cartRes.rows;
//         const orderCurrency = cartRows[0].currency;
//         const productUids = cartRows.map((c) => c.product_uid);

//         const productsRes = await client.query(
//             `SELECT * FROM products
//              WHERE product_uid = ANY($1::text[])
//              ORDER BY product_uid ASC
//              FOR UPDATE`,
//             [productUids]
//         );

//         const productMap = new Map(productsRes.rows.map((p) => [p.product_uid, p]));

//         let subtotalAmount = 0;
//         let totalAmount = 0;
//         const preparedItems = [];

//         for (const cartRow of cartRows) {
//             const product = productMap.get(cartRow.product_uid);
//             if (!product) {
//                 await client.query("ROLLBACK");
//                 return { error: "PRODUCT_NOT_FOUND", product_uid: cartRow.product_uid };
//             }
//             if (!product.is_active) {
//                 await client.query("ROLLBACK");
//                 return { error: "PRODUCT_INACTIVE", product_uid: cartRow.product_uid, name: product.name };
//             }
//             if (product.quantity < cartRow.quantity) {
//                 await client.query("ROLLBACK");
//                 return {
//                     error: "INSUFFICIENT_STOCK",
//                     product_uid: cartRow.product_uid,
//                     name: product.name,
//                     available_quantity: product.quantity
//                 };
//             }

//             const matched = resolveProductPricing(product, cartRow.currency);
//             if (!matched) {
//                 await client.query("ROLLBACK");
//                 return { error: "INVALID_CURRENCY", product_uid: cartRow.product_uid };
//             }

//             const unitPrice = Number(matched.price);
//             const finalUnitPrice = Number(matched.final_price);
//             const lineSubtotal = Number((unitPrice * cartRow.quantity).toFixed(2));
//             const lineTotal = Number((finalUnitPrice * cartRow.quantity).toFixed(2));

//             subtotalAmount += lineSubtotal;
//             totalAmount += lineTotal;

//             preparedItems.push({
//                 product,
//                 quantity: cartRow.quantity,
//                 unitPrice,
//                 discount: Number(matched.discount),
//                 discountType: matched.discount_type,
//                 finalUnitPrice,
//                 lineTotal
//             });
//         }

//         subtotalAmount = Number(subtotalAmount.toFixed(2));
//         totalAmount = Number(totalAmount.toFixed(2));
//         const discountAmount = Number((subtotalAmount - totalAmount).toFixed(2));

//         const order_uid = `ORD-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
//         const orderRes = await client.query(
//             `INSERT INTO orders (
//                 order_uid, user_id, order_type, currency,
//                 subtotal_amount, discount_amount, total_amount,
//                 shipping_address, notes, status
//             )
//             VALUES ($1, $2, 'cart', $3, $4, $5, $6, $7, $8, 'confirmed')
//             RETURNING *`,
//             [
//                 order_uid,
//                 user_id,
//                 orderCurrency,
//                 subtotalAmount,
//                 discountAmount,
//                 totalAmount,
//                 shipping_address,
//                 notes
//             ]
//         );

//         const insertedItems = [];
//         const updatedProducts = [];

//         for (const entry of preparedItems) {
//             const updProdRes = await client.query(
//                 `UPDATE products
//                  SET quantity = quantity - $2, updated_at = CURRENT_TIMESTAMP
//                  WHERE product_uid = $1
//                  RETURNING *`,
//                 [entry.product.product_uid, entry.quantity]
//             );
//             updatedProducts.push(updProdRes.rows[0]);

//             const itemInsertRes = await client.query(
//                 `INSERT INTO order_items (
//                     order_uid, product_uid, product_name, product_type, quantity,
//                     unit_price, discount, discount_type, final_unit_price, line_total
//                 )
//                 VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
//                 RETURNING *`,
//                 [
//                     order_uid,
//                     entry.product.product_uid,
//                     entry.product.name,
//                     entry.product.product_type,
//                     entry.quantity,
//                     entry.unitPrice,
//                     entry.discount,
//                     entry.discountType,
//                     entry.finalUnitPrice,
//                     entry.lineTotal
//                 ]
//             );
//             insertedItems.push(itemInsertRes.rows[0]);
//         }

//         await client.query(`DELETE FROM cart_items WHERE user_id = $1`, [user_id]);

//         await client.query("COMMIT");

//         return {
//             order: {
//                 ...orderRes.rows[0],
//                 items: insertedItems
//             },
//             updatedProducts
//         };
//     } catch (err) {
//         await client.query("ROLLBACK");
//         throw err;
//     } finally {
//         client.release();
//     }
// };

// // =====================================================
// // 8. GET USER ORDERS
// // =====================================================
// const getUserOrders = async (user_id, limit = 20, offset = 0) => {
//     const result = await pool.query(
//         `SELECT
//             o.*,
//             COALESCE(
//                 json_agg(oi.* ORDER BY oi.id ASC) FILTER (WHERE oi.id IS NOT NULL),
//                 '[]'::json
//             ) AS items
//          FROM orders o
//          LEFT JOIN order_items oi ON oi.order_uid = o.order_uid
//          WHERE o.user_id = $1
//          GROUP BY o.id
//          ORDER BY o.created_at DESC
//          LIMIT $2 OFFSET $3`,
//         [user_id, limit, offset]
//     );
//     return result.rows;
// };

// // =====================================================
// // 9. GET SINGLE ORDER BY ORDER_UID
// // =====================================================
// const getOrderByUid = async (order_uid, user_id) => {
//     const result = await pool.query(
//         `SELECT
//             o.*,
//             COALESCE(
//                 json_agg(oi.* ORDER BY oi.id ASC) FILTER (WHERE oi.id IS NOT NULL),
//                 '[]'::json
//             ) AS items
//          FROM orders o
//          LEFT JOIN order_items oi ON oi.order_uid = o.order_uid
//          WHERE o.order_uid = $1 AND o.user_id = $2
//          GROUP BY o.id
//          LIMIT 1`,
//         [order_uid, user_id]
//     );
//     return result.rows[0] || null;
// };

// module.exports = {
//     addToCart,
//     getUserCart,
//     updateCartItemQuantity,
//     removeFromCart,
//     clearUserCart,
//     directBuyProduct,
//     checkoutUserCart,
//     getUserOrders,
//     getOrderByUid
// };


// module/Ecommerce/cartBuyNowModule.js
const pool = require("../../config/connection");
const crypto = require("crypto");

// =====================================================
// CREATE CARTS, CART_ITEMS & BUY_NOW_ITEMS TABLES
// =====================================================
(async () => {
    try {
        await pool.query(`
            CREATE TABLE IF NOT EXISTS carts (
                id SERIAL PRIMARY KEY,
                user_id INT UNIQUE NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

                FOREIGN KEY (user_id)
                    REFERENCES users(id)
                    ON DELETE CASCADE
            );
        `);

        await pool.query(`
            CREATE TABLE IF NOT EXISTS cart_items (
                id SERIAL PRIMARY KEY,
                cart_id INT NOT NULL,
                product_id INT NOT NULL,
                quantity INT NOT NULL CHECK (quantity > 0),
                currency VARCHAR(10) NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

                FOREIGN KEY (cart_id)
                    REFERENCES carts(id)
                    ON DELETE CASCADE,

                FOREIGN KEY (product_id)
                    REFERENCES products(id)
                    ON DELETE CASCADE,

                UNIQUE (cart_id, product_id, currency)
            );
        `);

        await pool.query(`
            CREATE TABLE IF NOT EXISTS buy_now_items (
                id SERIAL PRIMARY KEY,
                buy_now_uid VARCHAR(50) UNIQUE NOT NULL,
                user_id INT NOT NULL,
                product_id INT NOT NULL,
                quantity INT NOT NULL CHECK (quantity > 0),
                currency VARCHAR(10) NOT NULL,
                unit_price NUMERIC(12, 2) NOT NULL,
                total_price NUMERIC(12, 2) NOT NULL,
                status VARCHAR(20) NOT NULL DEFAULT 'pending'
                    CHECK (status IN ('pending', 'completed', 'cancelled')),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

                FOREIGN KEY (user_id)
                    REFERENCES users(id)
                    ON DELETE CASCADE,

                FOREIGN KEY (product_id)
                    REFERENCES products(id)
                    ON DELETE CASCADE
            );
        `);

        console.log("Carts, cart_items, and buy_now_items tables ready");
    } catch (err) {
        console.error("Error creating cart/buy_now tables:", err.message);
    }
})();

// =====================================================
// HELPERS
// =====================================================
const getOrCreateCart = async (userId, db = pool) => {
    await db.query(
        `INSERT INTO carts (user_id) VALUES ($1) ON CONFLICT (user_id) DO NOTHING`,
        [userId]
    );
    const res = await db.query(`SELECT * FROM carts WHERE user_id = $1 LIMIT 1`, [userId]);
    return res.rows[0];
};

const resolveProductPrice = (product, currency) => {
    const code = String(currency || "").trim().toUpperCase();
    const pricingList = Array.isArray(product.pricing) ? product.pricing : [];
    const match = pricingList.find((p) => String(p.currency).toUpperCase() === code);
    if (!match) {
        throw new Error(`Product is not available in currency: ${code}`);
    }
    return {
        currency: code,
        unit_price: Number(match.final_price ?? match.price)
    };
};

// =====================================================
// 1. ADD TO CART (OR INCREMENT QUANTITY IF ALREADY IN CART)
// =====================================================
const addToCart = async ({ userId, productId, quantity = 1, currency }) => {
    const productRes = await pool.query(
        `SELECT * FROM products WHERE id = $1 AND is_active = TRUE LIMIT 1`,
        [productId]
    );
    const product = productRes.rows[0];

    if (!product) {
        throw new Error("Product not found or inactive");
    }

    const { currency: currCode } = resolveProductPrice(product, currency);

    if (product.quantity < quantity) {
        throw new Error(`Only ${product.quantity} unit(s) available in stock`);
    }

    const cart = await getOrCreateCart(userId);

    const itemRes = await pool.query(
        `
        INSERT INTO cart_items (cart_id, product_id, quantity, currency)
        VALUES ($1, $2, $3, $4)
        ON CONFLICT (cart_id, product_id, currency)
        DO UPDATE SET
            quantity = cart_items.quantity + EXCLUDED.quantity,
            updated_at = CURRENT_TIMESTAMP
        RETURNING *
        `,
        [cart.id, productId, quantity, currCode]
    );

    // Ensure combined quantity doesn't exceed stock
    if (itemRes.rows[0].quantity > product.quantity) {
        await pool.query(
            `UPDATE cart_items SET quantity = $1 WHERE id = $2`,
            [product.quantity, itemRes.rows[0].id]
        );
        throw new Error(`Cart quantity exceeds available stock (${product.quantity})`);
    }

    return {
        cart_id: cart.id,
        item: itemRes.rows[0]
    };
};

// =====================================================
// 2. GET USER CART (WITH CART_ID, ITEMS & LIVE PRICING)
// =====================================================
const getUserCart = async (userId) => {
    const cart = await getOrCreateCart(userId);

    const itemsRes = await pool.query(
        `
        SELECT
            ci.id AS cart_item_id,
            ci.cart_id,
            ci.product_id,
            ci.quantity,
            ci.currency,
            p.product_uid,
            p.name,
            p.product_type,
            p.media,
            p.pricing,
            p.quantity AS stock_available,
            p.is_active
        FROM cart_items ci
        JOIN products p ON p.id = ci.product_id
        WHERE ci.cart_id = $1
        ORDER BY ci.created_at DESC
        `,
        [cart.id]
    );

    let grandTotal = 0;
    const items = itemsRes.rows.map((row) => {
        const pricingList = Array.isArray(row.pricing) ? row.pricing : [];
        const priceObj = pricingList.find(
            (p) => String(p.currency).toUpperCase() === String(row.currency).toUpperCase()
        );
        const unitPrice = priceObj ? Number(priceObj.final_price ?? priceObj.price) : 0;
        const itemTotal = Number((unitPrice * row.quantity).toFixed(2));
        grandTotal += itemTotal;

        return {
            cart_item_id: row.cart_item_id,
            product_id: row.product_id,
            product_uid: row.product_uid,
            name: row.name,
            product_type: row.product_type,
            media: row.media,
            currency: row.currency,
            unit_price: unitPrice,
            quantity: row.quantity,
            item_total: itemTotal,
            stock_available: row.stock_available,
            is_active: row.is_active
        };
    });

    return {
        cart_id: cart.id,
        user_id: userId,
        total_items: items.length,
        grand_total: Number(grandTotal.toFixed(2)),
        items
    };
};

// =====================================================
// 3. UPDATE CART ITEM QUANTITY
// =====================================================
const updateCartItemQuantity = async ({ userId, cartItemId, quantity }) => {
    const cart = await getOrCreateCart(userId);

    const existing = await pool.query(
        `
        SELECT ci.*, p.quantity AS stock_available
        FROM cart_items ci
        JOIN products p ON p.id = ci.product_id
        WHERE ci.id = $1 AND ci.cart_id = $2
        LIMIT 1
        `,
        [cartItemId, cart.id]
    );

    if (!existing.rows[0]) {
        return null;
    }

    if (quantity > existing.rows[0].stock_available) {
        throw new Error(`Only ${existing.rows[0].stock_available} unit(s) available in stock`);
    }

    const updated = await pool.query(
        `
        UPDATE cart_items
        SET quantity = $1, updated_at = CURRENT_TIMESTAMP
        WHERE id = $2 AND cart_id = $3
        RETURNING *
        `,
        [quantity, cartItemId, cart.id]
    );

    return updated.rows[0];
};

// =====================================================
// 4. REMOVE ITEM FROM CART / CLEAR CART
// =====================================================
const removeCartItem = async ({ userId, cartItemId }) => {
    const cart = await getOrCreateCart(userId);
    const result = await pool.query(
        `DELETE FROM cart_items WHERE id = $1 AND cart_id = $2 RETURNING *`,
        [cartItemId, cart.id]
    );
    return result.rows[0] || null;
};

const clearCart = async (cartId, db = pool) => {
    await db.query(`DELETE FROM cart_items WHERE cart_id = $1`, [cartId]);
};

// =====================================================
// 5. BUY NOW (CREATE DIRECT BUY SESSION WITH BUY_NOW_ID)
// =====================================================
const createBuyNow = async ({ userId, productId, quantity = 1, currency }) => {
    const productRes = await pool.query(
        `SELECT * FROM products WHERE id = $1 AND is_active = TRUE LIMIT 1`,
        [productId]
    );
    const product = productRes.rows[0];

    if (!product) {
        throw new Error("Product not found or inactive");
    }

    if (product.quantity < quantity) {
        throw new Error(`Only ${product.quantity} unit(s) available in stock`);
    }

    const { currency: currCode, unit_price } = resolveProductPrice(product, currency);
    const totalPrice = Number((unit_price * quantity).toFixed(2));
    const buyNowUid = `BN-${Date.now()}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;

    const result = await pool.query(
        `
        INSERT INTO buy_now_items (
            buy_now_uid, user_id, product_id, quantity,
            currency, unit_price, total_price
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING *
        `,
        [buyNowUid, userId, productId, quantity, currCode, unit_price, totalPrice]
    );

    return {
        ...result.rows[0],
        product_uid: product.product_uid,
        product_name: product.name,
        product_type: product.product_type,
        media: product.media
    };
};

// =====================================================
// 6. GET BUY NOW RECORD BY ID
// =====================================================
const getBuyNowById = async (buyNowId, userId) => {
    const result = await pool.query(
        `
        SELECT
            bn.*,
            p.product_uid,
            p.name AS product_name,
            p.product_type,
            p.media,
            p.quantity AS stock_available
        FROM buy_now_items bn
        JOIN products p ON p.id = bn.product_id
        WHERE bn.id = $1 AND bn.user_id = $2
        LIMIT 1
        `,
        [buyNowId, userId]
    );

    return result.rows[0] || null;
};

module.exports = {
    getOrCreateCart,
    addToCart,
    getUserCart,
    updateCartItemQuantity,
    removeCartItem,
    clearCart,
    createBuyNow,
    getBuyNowById
};