// // controller/Ecommerce/cartOrderController.js
// const {
//     addToCart,
//     getUserCart,
//     updateCartItemQuantity,
//     removeFromCart,
//     clearUserCart,
//     directBuyProduct,
//     checkoutUserCart,
//     getUserOrders,
//     getOrderByUid
// } = require("../../module/Ecommerce/cartOrderModule");

// // =====================================================
// // 1. ADD TO CART
// // POST /api/ecommerce/cart
// // =====================================================
// const addItemToCart = async (req, res) => {
//     try {
//         const user_id = req.user.id;
//         const { product_uid, quantity = 1, currency } = req.body || {};

//         if (!product_uid?.trim()) {
//             return res.status(400).json({
//                 success: false,
//                 message: "product_uid is required"
//             });
//         }

//         const qty = Number(quantity);
//         if (!Number.isInteger(qty) || qty <= 0) {
//             return res.status(400).json({
//                 success: false,
//                 message: "quantity must be a positive integer"
//             });
//         }

//         const result = await addToCart({
//             user_id,
//             product_uid: product_uid.trim(),
//             quantity: qty,
//             currency
//         });

//         if (result.error === "PRODUCT_NOT_FOUND") {
//             return res.status(404).json({ success: false, message: "Product not found" });
//         }
//         if (result.error === "PRODUCT_INACTIVE") {
//             return res.status(400).json({ success: false, message: "Product is currently unavailable" });
//         }
//         if (result.error === "INVALID_CURRENCY") {
//             return res.status(400).json({
//                 success: false,
//                 message: `Selected currency is not supported for this product. Available: ${result.available_currencies.join(", ")}`
//             });
//         }
//         if (result.error === "CURRENCY_MISMATCH") {
//             return res.status(400).json({
//                 success: false,
//                 message: `Your cart already contains items in ${result.cart_currency}. Checkout or clear your cart before adding items in another currency.`
//             });
//         }
//         if (result.error === "INSUFFICIENT_STOCK") {
//             return res.status(400).json({
//                 success: false,
//                 message: `Only ${result.available_quantity} unit(s) available in stock`
//             });
//         }

//         const cart = await getUserCart(user_id);

//         return res.status(200).json({
//             success: true,
//             message: "Item added to cart",
//             data: cart
//         });
//     } catch (error) {
//         console.error("addItemToCart error:", error.message);
//         return res.status(500).json({
//             success: false,
//             message: "Failed to add item to cart",
//             error: error.message
//         });
//     }
// };

// // =====================================================
// // 2. VIEW CART
// // GET /api/ecommerce/cart
// // =====================================================
// const viewCart = async (req, res) => {
//     try {
//         const cart = await getUserCart(req.user.id);
//         return res.status(200).json({
//             success: true,
//             message: "Cart fetched successfully",
//             data: cart
//         });
//     } catch (error) {
//         console.error("viewCart error:", error.message);
//         return res.status(500).json({
//             success: false,
//             message: "Failed to fetch cart",
//             error: error.message
//         });
//     }
// };

// // =====================================================
// // 3. UPDATE CART ITEM QUANTITY
// // PATCH /api/ecommerce/cart/:product_uid
// // =====================================================
// const updateCartItem = async (req, res) => {
//     try {
//         const user_id = req.user.id;
//         const { product_uid } = req.params;
//         const qty = Number(req.body?.quantity);

//         if (!Number.isInteger(qty) || qty < 0) {
//             return res.status(400).json({
//                 success: false,
//                 message: "quantity must be a non-negative integer (send 0 to remove item)"
//             });
//         }

//         const result = await updateCartItemQuantity({
//             user_id,
//             product_uid,
//             quantity: qty
//         });

//         if (result.error === "CART_ITEM_NOT_FOUND") {
//             return res.status(404).json({ success: false, message: "Item not found in cart" });
//         }
//         if (result.error === "PRODUCT_NOT_FOUND") {
//             return res.status(404).json({ success: false, message: "Product not found" });
//         }
//         if (result.error === "PRODUCT_INACTIVE") {
//             return res.status(400).json({ success: false, message: "Product is currently unavailable" });
//         }
//         if (result.error === "INSUFFICIENT_STOCK") {
//             return res.status(400).json({
//                 success: false,
//                 message: `Only ${result.available_quantity} unit(s) available in stock`
//             });
//         }

//         const cart = await getUserCart(user_id);

//         return res.status(200).json({
//             success: true,
//             message: result.removed ? "Item removed from cart" : "Cart updated",
//             data: cart
//         });
//     } catch (error) {
//         console.error("updateCartItem error:", error.message);
//         return res.status(500).json({
//             success: false,
//             message: "Failed to update cart item",
//             error: error.message
//         });
//     }
// };

// // =====================================================
// // 4. REMOVE ITEM FROM CART
// // DELETE /api/ecommerce/cart/:product_uid
// // =====================================================
// const deleteCartItem = async (req, res) => {
//     try {
//         const user_id = req.user.id;
//         const { product_uid } = req.params;

//         const deleted = await removeFromCart({ user_id, product_uid });
//         if (!deleted) {
//             return res.status(404).json({
//                 success: false,
//                 message: "Item not found in cart"
//             });
//         }

//         const cart = await getUserCart(user_id);

//         return res.status(200).json({
//             success: true,
//             message: "Item removed from cart",
//             data: cart
//         });
//     } catch (error) {
//         console.error("deleteCartItem error:", error.message);
//         return res.status(500).json({
//             success: false,
//             message: "Failed to remove item from cart",
//             error: error.message
//         });
//     }
// };

// // =====================================================
// // 5. CLEAR ENTIRE CART
// // DELETE /api/ecommerce/cart
// // =====================================================
// const emptyCart = async (req, res) => {
//     try {
//         await clearUserCart(req.user.id);
//         return res.status(200).json({
//             success: true,
//             message: "Cart cleared successfully",
//             data: {
//                 currency: null,
//                 item_count: 0,
//                 total_units: 0,
//                 subtotal_amount: 0,
//                 discount_amount: 0,
//                 total_amount: 0,
//                 items: []
//             }
//         });
//     } catch (error) {
//         console.error("emptyCart error:", error.message);
//         return res.status(500).json({
//             success: false,
//             message: "Failed to clear cart",
//             error: error.message
//         });
//     }
// };

// // =====================================================
// // 6. DIRECT BUY
// // POST /api/ecommerce/buy  OR  POST /api/ecommerce/products/:product_uid/buy
// // =====================================================
// const buyProductDirect = async (req, res) => {
//     try {
//         const user_id = req.user.id;
//         const product_uid = String(req.params.product_uid || req.body?.product_uid || "").trim();
//         const { quantity = 1, currency, shipping_address = null, notes = null } = req.body || {};

//         if (!product_uid) {
//             return res.status(400).json({
//                 success: false,
//                 message: "product_uid is required"
//             });
//         }

//         const qty = Number(quantity);
//         if (!Number.isInteger(qty) || qty <= 0) {
//             return res.status(400).json({
//                 success: false,
//                 message: "quantity must be a positive integer"
//             });
//         }

//         const result = await directBuyProduct({
//             user_id,
//             product_uid,
//             quantity: qty,
//             currency,
//             shipping_address,
//             notes
//         });

//         if (result.error === "PRODUCT_NOT_FOUND") {
//             return res.status(404).json({ success: false, message: "Product not found" });
//         }
//         if (result.error === "PRODUCT_INACTIVE") {
//             return res.status(400).json({ success: false, message: "Product is currently unavailable" });
//         }
//         if (result.error === "INSUFFICIENT_STOCK") {
//             return res.status(400).json({
//                 success: false,
//                 message: `Insufficient stock. Only ${result.available_quantity} unit(s) left`
//             });
//         }
//         if (result.error === "INVALID_CURRENCY") {
//             return res.status(400).json({
//                 success: false,
//                 message: `Selected currency is not supported for this product. Available: ${result.available_currencies.join(", ")}`
//             });
//         }

//         const io = req.app.get("io");
//         if (io) {
//             io.emit("product_updated", result.updatedProduct);
//             io.emit("order_created", result.order);
//         }

//         return res.status(201).json({
//             success: true,
//             message: "Purchase completed successfully",
//             order: result.order,
//             remaining_stock: result.updatedProduct.quantity
//         });
//     } catch (error) {
//         console.error("buyProductDirect error:", error.message);
//         return res.status(500).json({
//             success: false,
//             message: "Failed to complete purchase",
//             error: error.message
//         });
//     }
// };

// // =====================================================
// // 7. CHECKOUT CART
// // POST /api/ecommerce/cart/checkout
// // =====================================================
// const checkoutCart = async (req, res) => {
//     try {
//         const user_id = req.user.id;
//         const { shipping_address = null, notes = null } = req.body || {};

//         const result = await checkoutUserCart({
//             user_id,
//             shipping_address,
//             notes
//         });

//         if (result.error === "CART_EMPTY") {
//             return res.status(400).json({ success: false, message: "Your cart is empty" });
//         }
//         if (result.error === "PRODUCT_NOT_FOUND") {
//             return res.status(404).json({
//                 success: false,
//                 message: `Product ${result.product_uid} no longer exists`
//             });
//         }
//         if (result.error === "PRODUCT_INACTIVE") {
//             return res.status(400).json({
//                 success: false,
//                 message: `${result.name} (${result.product_uid}) is no longer available`
//             });
//         }
//         if (result.error === "INSUFFICIENT_STOCK") {
//             return res.status(400).json({
//                 success: false,
//                 message: `Insufficient stock for ${result.name}. Only ${result.available_quantity} unit(s) available`
//             });
//         }
//         if (result.error === "INVALID_CURRENCY") {
//             return res.status(400).json({
//                 success: false,
//                 message: `Currency mismatch for product ${result.product_uid}`
//             });
//         }

//         const io = req.app.get("io");
//         if (io) {
//             for (const prod of result.updatedProducts) {
//                 io.emit("product_updated", prod);
//             }
//             io.emit("order_created", result.order);
//         }

//         return res.status(201).json({
//             success: true,
//             message: "Cart checked out successfully",
//             order: result.order
//         });
//     } catch (error) {
//         console.error("checkoutCart error:", error.message);
//         return res.status(500).json({
//             success: false,
//             message: "Failed to checkout cart",
//             error: error.message
//         });
//     }
// };

// // =====================================================
// // 8. VIEW MY ORDERS
// // GET /api/ecommerce/orders?limit=20&offset=0
// // =====================================================
// const viewMyOrders = async (req, res) => {
//     try {
//         const limit = Math.min(100, parseInt(req.query.limit, 10) || 20);
//         const offset = Math.max(0, parseInt(req.query.offset, 10) || 0);

//         const orders = await getUserOrders(req.user.id, limit, offset);

//         return res.status(200).json({
//             success: true,
//             message: "Orders fetched successfully",
//             count: orders.length,
//             data: orders
//         });
//     } catch (error) {
//         console.error("viewMyOrders error:", error.message);
//         return res.status(500).json({
//             success: false,
//             message: "Failed to fetch orders",
//             error: error.message
//         });
//     }
// };

// // =====================================================
// // 9. VIEW SINGLE ORDER BY ORDER_UID
// // GET /api/ecommerce/orders/:order_uid
// // =====================================================
// const viewOrderDetails = async (req, res) => {
//     try {
//         const { order_uid } = req.params;
//         const order = await getOrderByUid(order_uid, req.user.id);

//         if (!order) {
//             return res.status(404).json({
//                 success: false,
//                 message: "Order not found"
//             });
//         }

//         return res.status(200).json({
//             success: true,
//             message: "Order fetched successfully",
//             data: order
//         });
//     } catch (error) {
//         console.error("viewOrderDetails error:", error.message);
//         return res.status(500).json({
//             success: false,
//             message: "Failed to fetch order",
//             error: error.message
//         });
//     }
// };

// module.exports = {
//     addItemToCart,
//     viewCart,
//     updateCartItem,
//     deleteCartItem,
//     emptyCart,
//     buyProductDirect,
//     checkoutCart,
//     viewMyOrders,
//     viewOrderDetails
// };

// controller/Ecommerce/cartBuyNowController.js
const {
    getOrCreateCart,
    addToCart,
    getUserCart,
    updateCartItemQuantity,
    removeCartItem,
    clearCart,
    createBuyNow,
    getBuyNowById
} = require("../module/cart_directModule");

// =====================================================
// 1. ADD ITEM TO CART
// POST /api/ecommerce/cart
// Body: { product_id, quantity, currency }
// =====================================================
const addItemToCart = async (req, res) => {
    try {
        const userId = req.user.id;
        const { product_id, quantity = 1, currency } = req.body;

        const productId = Number(product_id);
        const qty = Number(quantity);

        if (!Number.isInteger(productId) || productId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Valid product_id is required"
            });
        }

        if (!Number.isInteger(qty) || qty <= 0) {
            return res.status(400).json({
                success: false,
                message: "quantity must be a positive integer"
            });
        }

        if (!currency || !String(currency).trim()) {
            return res.status(400).json({
                success: false,
                message: "currency is required (e.g., INR, USD)"
            });
        }

        const result = await addToCart({
            userId,
            productId,
            quantity: qty,
            currency: String(currency).trim().toUpperCase()
        });

        return res.status(201).json({
            success: true,
            message: "Item added to cart successfully",
            data: result
        });
    } catch (error) {
        console.error("addItemToCart error:", error.message);

        if (
            error.message.includes("not found") ||
            error.message.includes("not available") ||
            error.message.includes("stock")
        ) {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        return res.status(500).json({
            success: false,
            message: "Failed to add item to cart",
            error: error.message
        });
    }
};

// =====================================================
// 2. GET MY CART
// GET /api/ecommerce/cart
// =====================================================
const viewMyCart = async (req, res) => {
    try {
        const cart = await getUserCart(req.user.id);

        return res.status(200).json({
            success: true,
            message: "Cart fetched successfully",
            data: cart
        });
    } catch (error) {
        console.error("viewMyCart error:", error.message);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch cart",
            error: error.message
        });
    }
};

// =====================================================
// 3. UPDATE CART ITEM QUANTITY
// PUT /api/ecommerce/cart/:cartItemId
// Body: { quantity }
// =====================================================
const editCartItemQuantity = async (req, res) => {
    try {
        const userId = req.user.id;
        const cartItemId = Number(req.params.cartItemId);
        const qty = Number(req.body.quantity);

        if (!Number.isInteger(cartItemId) || cartItemId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Valid cartItemId is required"
            });
        }

        if (!Number.isInteger(qty) || qty <= 0) {
            return res.status(400).json({
                success: false,
                message: "quantity must be a positive integer"
            });
        }

        const updated = await updateCartItemQuantity({
            userId,
            cartItemId,
            quantity: qty
        });

        if (!updated) {
            return res.status(404).json({
                success: false,
                message: "Cart item not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Cart item quantity updated",
            data: updated
        });
    } catch (error) {
        console.error("editCartItemQuantity error:", error.message);

        if (error.message.includes("stock")) {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        return res.status(500).json({
            success: false,
            message: "Failed to update cart item",
            error: error.message
        });
    }
};

// =====================================================
// 4. REMOVE SINGLE ITEM FROM CART
// DELETE /api/ecommerce/cart/:cartItemId
// =====================================================
const deleteCartItem = async (req, res) => {
    try {
        const userId = req.user.id;
        const cartItemId = Number(req.params.cartItemId);

        if (!Number.isInteger(cartItemId) || cartItemId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Valid cartItemId is required"
            });
        }

        const removed = await removeCartItem({ userId, cartItemId });

        if (!removed) {
            return res.status(404).json({
                success: false,
                message: "Cart item not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Item removed from cart",
            data: removed
        });
    } catch (error) {
        console.error("deleteCartItem error:", error.message);
        return res.status(500).json({
            success: false,
            message: "Failed to remove cart item",
            error: error.message
        });
    }
};

// =====================================================
// 5. CLEAR ENTIRE CART
// DELETE /api/ecommerce/cart
// =====================================================
const emptyMyCart = async (req, res) => {
    try {
        const cart = await getOrCreateCart(req.user.id);
        await clearCart(cart.id);

        return res.status(200).json({
            success: true,
            message: "Cart cleared successfully"
        });
    } catch (error) {
        console.error("emptyMyCart error:", error.message);
        return res.status(500).json({
            success: false,
            message: "Failed to clear cart",
            error: error.message
        });
    }
};

// =====================================================
// 6. BUY NOW (CREATE DIRECT BUY SESSION)
// POST /api/ecommerce/buy-now
// Body: { product_id, quantity, currency }
// =====================================================
const buyNowProduct = async (req, res) => {
    try {
        const userId = req.user.id;
        const { product_id, quantity = 1, currency } = req.body;

        const productId = Number(product_id);
        const qty = Number(quantity);

        if (!Number.isInteger(productId) || productId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Valid product_id is required"
            });
        }

        if (!Number.isInteger(qty) || qty <= 0) {
            return res.status(400).json({
                success: false,
                message: "quantity must be a positive integer"
            });
        }

        if (!currency || !String(currency).trim()) {
            return res.status(400).json({
                success: false,
                message: "currency is required (e.g., INR, USD)"
            });
        }

        const buyNowRecord = await createBuyNow({
            userId,
            productId,
            quantity: qty,
            currency: String(currency).trim().toUpperCase()
        });

        return res.status(201).json({
            success: true,
            message: "Buy Now session created. Use buy_now_id for checkout.",
            buy_now_id: buyNowRecord.id,
            data: buyNowRecord
        });
    } catch (error) {
        console.error("buyNowProduct error:", error.message);

        if (
            error.message.includes("not found") ||
            error.message.includes("not available") ||
            error.message.includes("stock")
        ) {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        return res.status(500).json({
            success: false,
            message: "Failed to create Buy Now session",
            error: error.message
        });
    }
};

// =====================================================
// 7. GET BUY NOW SESSION BY ID
// GET /api/ecommerce/buy-now/:buyNowId
// =====================================================
const viewBuyNowItem = async (req, res) => {
    try {
        const buyNowId = Number(req.params.buyNowId);

        if (!Number.isInteger(buyNowId) || buyNowId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Valid buyNowId is required"
            });
        }

        const record = await getBuyNowById(buyNowId, req.user.id);

        if (!record) {
            return res.status(404).json({
                success: false,
                message: "Buy Now session not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Buy Now session fetched successfully",
            data: record
        });
    } catch (error) {
        console.error("viewBuyNowItem error:", error.message);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch Buy Now session",
            error: error.message
        });
    }
};

module.exports = {
    addItemToCart,
    viewMyCart,
    editCartItemQuantity,
    deleteCartItem,
    emptyMyCart,
    buyNowProduct,
    viewBuyNowItem
};