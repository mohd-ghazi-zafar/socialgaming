// routes/Ecommerce/ecommerceOrderRoutes.js
const express = require("express");
const router = express.Router();

const {
    addItemToCart,
    viewMyCart,
    editCartItemQuantity,
    deleteCartItem,
    emptyMyCart,
    buyNowProduct,
    viewBuyNowItem
} = require("../controller/cart_directController");


const { verifyToken } = require("../../middleware/jwtauthication");

// =====================================================
// CART ROUTES (USER)
// =====================================================

// ADD ITEM TO CART
router.post("/cart", verifyToken, addItemToCart);

// GET MY CART (RETURNS cart_id & ITEMS)
router.get("/cart", verifyToken, viewMyCart);

// UPDATE CART ITEM QUANTITY
router.put("/cart/:cartItemId", verifyToken, editCartItemQuantity);

// REMOVE SINGLE ITEM FROM CART
router.delete("/cart/:cartItemId", verifyToken, deleteCartItem);

// CLEAR ENTIRE CART
router.delete("/cart", verifyToken, emptyMyCart);

// =====================================================
// BUY NOW ROUTES (USER)
// =====================================================

// CREATE BUY NOW SESSION (RETURNS buy_now_id)
router.post("/buy-now", verifyToken, buyNowProduct);

// GET BUY NOW SESSION BY ID
router.get("/buy-now/:buyNowId", verifyToken, viewBuyNowItem);


module.exports = router;