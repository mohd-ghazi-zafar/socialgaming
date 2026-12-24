// routes/Ecommerce/productRoutes.js
const express = require("express");
const router = express.Router();

const {
    viewAllProducts,
    viewProductByUid,
    
} = require("../controller/productController");

const { verifyToken } = require("../../middleware/jwtauthication");

// Mounted at /api/ecommerce
router.get("/products/all", verifyToken, viewAllProducts);
router.get("/products/per/:product_uid", verifyToken, viewProductByUid);;

module.exports = router;