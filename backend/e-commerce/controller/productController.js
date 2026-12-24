// // controller/Ecommerce/productController.js
// const crypto = require("crypto");
// const fs = require("fs");
// const path = require("path");
// const {
//     createProduct,
//     getAllProducts,
//     getProductByUid,
//     updateProduct,
//     deleteProduct
// } = require("../../module/Ecommerce/productModule");

// const UPLOAD_DIR = path.join(__dirname, "../../uploads/products");
// const ALLOWED_PRODUCT_TYPES = ["physical", "digital", "in_game"];
// const ALLOWED_DISCOUNT_TYPES = ["percent", "flat"];

// const collectFiles = (req) => {
//     if (Array.isArray(req.files)) return req.files;
//     if (req.file) return [req.file];
//     const obj = req.files || {};
//     return [
//         ...(obj.media || []),
//         ...(obj.images || []),
//         ...(obj.image || []),
//         ...(obj.videos || []),
//         ...(obj.video || []),
//         ...(obj.file || [])
//     ];
// };

// const formatMediaList = (req, files) => {
//     const baseUrl = `${req.protocol}://${req.get("host")}`;
//     return files.map((file) => ({
//         url: `${baseUrl}/uploads/products/${file.filename}`,
//         type: file.mimetype.startsWith("video/") ? "video" : "image",
//         filename: file.filename
//     }));
// };

// const removeFilesFromDisk = (mediaList = []) => {
//     for (const item of mediaList) {
//         if (!item?.filename) continue;
//         const safeName = path.basename(item.filename);
//         const filePath = path.join(UPLOAD_DIR, safeName);
//         if (fs.existsSync(filePath)) {
//             fs.unlink(filePath, () => {});
//         }
//     }
// };

// const calculateFinalPrice = (price, discount, discountType) => {
//     if (discountType === "percent") {
//         const pct = Math.min(100, Math.max(0, discount));
//         return Number((price - (price * pct) / 100).toFixed(2));
//     }
//     return Number(Math.max(0, price - discount).toFixed(2));
// };

// const parseOptionalNumber = (val) => {
//     if (val === undefined || val === null || String(val).trim() === "") return null;
//     const num = Number(val);
//     return Number.isNaN(num) ? NaN : num;
// };

// // =====================================================
// // 1. ADD PRODUCT
// // POST /api/ecommerce/products
// // =====================================================
// const addProduct = async (req, res) => {
//     const files = collectFiles(req);
//     const mediaList = formatMediaList(req, files);

//     try {
//         const {
//             name,
//             product_type = "physical",
//             description = "",
//             price,
//             discount = 0,
//             discount_type = "percent",
//             delivery = "Standard delivery",
//             delivery_charge = 0,
//             category,
//             quantity = 0,
//             country,
//             currency = "INR"
//         } = req.body;

//         if (!name?.trim() || !category?.trim() || !country?.trim()) {
//             removeFilesFromDisk(mediaList);
//             return res.status(400).json({
//                 success: false,
//                 message: "name, category, and country are required"
//             });
//         }

//         const priceNum = parseOptionalNumber(price);
//         const discountNum = parseOptionalNumber(discount) ?? 0;
//         const deliveryChargeNum = parseOptionalNumber(delivery_charge) ?? 0;
//         const quantityNum = parseOptionalNumber(quantity) ?? 0;

//         if (priceNum === null || Number.isNaN(priceNum) || priceNum < 0) {
//             removeFilesFromDisk(mediaList);
//             return res.status(400).json({
//                 success: false,
//                 message: "Valid non-negative price is required"
//             });
//         }

//         if (
//             Number.isNaN(discountNum) || discountNum < 0 ||
//             Number.isNaN(deliveryChargeNum) || deliveryChargeNum < 0 ||
//             Number.isNaN(quantityNum) || !Number.isInteger(quantityNum) || quantityNum < 0
//         ) {
//             removeFilesFromDisk(mediaList);
//             return res.status(400).json({
//                 success: false,
//                 message: "discount, delivery_charge, and integer quantity must be non-negative numbers"
//             });
//         }

//         const normalizedType = String(product_type).toLowerCase();
//         const normalizedDiscountType = String(discount_type).toLowerCase();

//         if (!ALLOWED_PRODUCT_TYPES.includes(normalizedType)) {
//             removeFilesFromDisk(mediaList);
//             return res.status(400).json({
//                 success: false,
//                 message: `product_type must be one of: ${ALLOWED_PRODUCT_TYPES.join(", ")}`
//             });
//         }

//         if (!ALLOWED_DISCOUNT_TYPES.includes(normalizedDiscountType)) {
//             removeFilesFromDisk(mediaList);
//             return res.status(400).json({
//                 success: false,
//                 message: `discount_type must be one of: ${ALLOWED_DISCOUNT_TYPES.join(", ")}`
//             });
//         }

//         if (normalizedDiscountType === "percent" && discountNum > 100) {
//             removeFilesFromDisk(mediaList);
//             return res.status(400).json({
//                 success: false,
//                 message: "Percentage discount cannot exceed 100"
//             });
//         }

//         const finalPrice = calculateFinalPrice(priceNum, discountNum, normalizedDiscountType);
//         const product_uid = `PROD-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;

//         const product = await createProduct({
//             product_uid,
//             created_by: req.user?.id || null,
//             name: name.trim(),
//             product_type: normalizedType,
//             description: String(description).trim(),
//             media: mediaList,
//             price: priceNum,
//             discount: discountNum,
//             discount_type: normalizedDiscountType,
//             final_price: finalPrice,
//             delivery: String(delivery).trim(),
//             delivery_charge: deliveryChargeNum,
//             category: category.trim(),
//             quantity: quantityNum,
//             country: country.trim(),
//             currency: String(currency).trim().toUpperCase()
//         });

//         const io = req.app.get("io");
//         if (io) {
//             io.emit("product_created", product);
//         }

//         return res.status(201).json({
//             success: true,
//             message: "Product created successfully",
//             data: product
//         });
//     } catch (error) {
//         removeFilesFromDisk(mediaList);
//         console.error("addProduct error:", error.message);
//         return res.status(500).json({
//             success: false,
//             message: "Failed to create product",
//             error: error.message
//         });
//     }
// };

// // =====================================================
// // 2. GET ALL PRODUCTS
// // GET /api/ecommerce/products?category=&country=&product_type=&search=&is_active=&limit=20&offset=0
// // =====================================================
// const viewAllProducts = async (req, res) => {
//     try {
//         const { category, country, product_type, search, is_active } = req.query;
//         const limit = Math.min(100, parseInt(req.query.limit, 10) || 20);
//         const offset = Math.max(0, parseInt(req.query.offset, 10) || 0);

//         let activeFilter;
//         if (is_active === "true") activeFilter = true;
//         else if (is_active === "false") activeFilter = false;

//         const products = await getAllProducts({
//             category,
//             country,
//             product_type,
//             search,
//             is_active: activeFilter,
//             limit,
//             offset
//         });

//         return res.status(200).json({
//             success: true,
//             message: "Products fetched successfully",
//             count: products.length,
//             data: products
//         });
//     } catch (error) {
//         console.error("viewAllProducts error:", error.message);
//         return res.status(500).json({
//             success: false,
//             message: "Failed to fetch products",
//             error: error.message
//         });
//     }
// };

// // =====================================================
// // 3. GET SINGLE PRODUCT
// // GET /api/ecommerce/products/:product_uid
// // =====================================================
// const viewProductByUid = async (req, res) => {
//     try {
//         const { product_uid } = req.params;
//         const product = await getProductByUid(product_uid);

//         if (!product) {
//             return res.status(404).json({
//                 success: false,
//                 message: "Product not found"
//             });
//         }

//         return res.status(200).json({
//             success: true,
//             message: "Product fetched successfully",
//             data: product
//         });
//     } catch (error) {
//         console.error("viewProductByUid error:", error.message);
//         return res.status(500).json({
//             success: false,
//             message: "Failed to fetch product",
//             error: error.message
//         });
//     }
// };

// // =====================================================
// // 4. EDIT PRODUCT
// // PUT /api/ecommerce/products/:product_uid
// // Send replace_media=true in form-data to replace old media instead of appending
// // =====================================================
// const editProduct = async (req, res) => {
//     const files = collectFiles(req);
//     const uploadedMedia = formatMediaList(req, files);

//     try {
//         const { product_uid } = req.params;
//         const existing = await getProductByUid(product_uid);

//         if (!existing) {
//             removeFilesFromDisk(uploadedMedia);
//             return res.status(404).json({
//                 success: false,
//                 message: "Product not found"
//             });
//         }

//         const priceNum =
//             req.body.price !== undefined
//                 ? parseOptionalNumber(req.body.price)
//                 : Number(existing.price);
//         const discountNum =
//             req.body.discount !== undefined
//                 ? parseOptionalNumber(req.body.discount)
//                 : Number(existing.discount);
//         const deliveryChargeNum =
//             req.body.delivery_charge !== undefined
//                 ? parseOptionalNumber(req.body.delivery_charge)
//                 : Number(existing.delivery_charge);
//         const quantityNum =
//             req.body.quantity !== undefined
//                 ? parseOptionalNumber(req.body.quantity)
//                 : Number(existing.quantity);

//         if (
//             priceNum === null || Number.isNaN(priceNum) || priceNum < 0 ||
//             discountNum === null || Number.isNaN(discountNum) || discountNum < 0 ||
//             deliveryChargeNum === null || Number.isNaN(deliveryChargeNum) || deliveryChargeNum < 0 ||
//             quantityNum === null || Number.isNaN(quantityNum) || !Number.isInteger(quantityNum) || quantityNum < 0
//         ) {
//             removeFilesFromDisk(uploadedMedia);
//             return res.status(400).json({
//                 success: false,
//                 message: "Invalid numeric values for price, discount, delivery_charge, or quantity"
//             });
//         }

//         const productType =
//             req.body.product_type !== undefined
//                 ? String(req.body.product_type).toLowerCase()
//                 : existing.product_type;
//         const discountType =
//             req.body.discount_type !== undefined
//                 ? String(req.body.discount_type).toLowerCase()
//                 : existing.discount_type;

//         if (!ALLOWED_PRODUCT_TYPES.includes(productType)) {
//             removeFilesFromDisk(uploadedMedia);
//             return res.status(400).json({
//                 success: false,
//                 message: `product_type must be one of: ${ALLOWED_PRODUCT_TYPES.join(", ")}`
//             });
//         }

//         if (!ALLOWED_DISCOUNT_TYPES.includes(discountType)) {
//             removeFilesFromDisk(uploadedMedia);
//             return res.status(400).json({
//                 success: false,
//                 message: `discount_type must be one of: ${ALLOWED_DISCOUNT_TYPES.join(", ")}`
//             });
//         }

//         if (discountType === "percent" && discountNum > 100) {
//             removeFilesFromDisk(uploadedMedia);
//             return res.status(400).json({
//                 success: false,
//                 message: "Percentage discount cannot exceed 100"
//             });
//         }

//         const replaceMedia = String(req.body.replace_media) === "true";
//         const existingMedia = Array.isArray(existing.media) ? existing.media : [];
//         const finalMedia =
//             uploadedMedia.length > 0
//                 ? replaceMedia
//                     ? uploadedMedia
//                     : [...existingMedia, ...uploadedMedia]
//                 : existingMedia;

//         const isActive =
//             req.body.is_active !== undefined
//                 ? String(req.body.is_active) === "true" || req.body.is_active === true
//                 : existing.is_active;

//         const updated = await updateProduct(product_uid, {
//             name: req.body.name !== undefined ? req.body.name.trim() : existing.name,
//             product_type: productType,
//             description:
//                 req.body.description !== undefined
//                     ? String(req.body.description).trim()
//                     : existing.description,
//             media: finalMedia,
//             price: priceNum,
//             discount: discountNum,
//             discount_type: discountType,
//             final_price: calculateFinalPrice(priceNum, discountNum, discountType),
//             delivery:
//                 req.body.delivery !== undefined
//                     ? String(req.body.delivery).trim()
//                     : existing.delivery,
//             delivery_charge: deliveryChargeNum,
//             category:
//                 req.body.category !== undefined ? req.body.category.trim() : existing.category,
//             quantity: quantityNum,
//             country:
//                 req.body.country !== undefined ? req.body.country.trim() : existing.country,
//             currency:
//                 req.body.currency !== undefined
//                     ? String(req.body.currency).trim().toUpperCase()
//                     : existing.currency,
//             is_active: isActive
//         });

//         if (uploadedMedia.length > 0 && replaceMedia) {
//             removeFilesFromDisk(existingMedia);
//         }

//         const io = req.app.get("io");
//         if (io) {
//             io.emit("product_updated", updated);
//         }

//         return res.status(200).json({
//             success: true,
//             message: "Product updated successfully",
//             data: updated
//         });
//     } catch (error) {
//         removeFilesFromDisk(uploadedMedia);
//         console.error("editProduct error:", error.message);
//         return res.status(500).json({
//             success: false,
//             message: "Failed to update product",
//             error: error.message
//         });
//     }
// };

// // =====================================================
// // 5. DELETE PRODUCT
// // DELETE /api/ecommerce/products/:product_uid
// // =====================================================
// const removeProduct = async (req, res) => {
//     try {
//         const { product_uid } = req.params;
//         const deleted = await deleteProduct(product_uid);

//         if (!deleted) {
//             return res.status(404).json({
//                 success: false,
//                 message: "Product not found"
//             });
//         }

//         removeFilesFromDisk(Array.isArray(deleted.media) ? deleted.media : []);

//         const io = req.app.get("io");
//         if (io) {
//             io.emit("product_deleted", { product_uid: deleted.product_uid });
//         }

//         return res.status(200).json({
//             success: true,
//             message: "Product deleted successfully",
//             data: deleted
//         });
//     } catch (error) {
//         console.error("removeProduct error:", error.message);
//         return res.status(500).json({
//             success: false,
//             message: "Failed to delete product",
//             error: error.message
//         });
//     }
// };

// module.exports = {
//     addProduct,
//     viewAllProducts,
//     viewProductByUid,
//     editProduct,
//     removeProduct
// };








// changes by kashiffffffff






// controller/Ecommerce/productController.js
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const {
    createProduct,
    getAllProducts,
    getProductByUid,
    updateProduct,
    deleteProduct
} = require("../module/productModule");

const UPLOAD_DIR = path.join(__dirname, "../../uploads/products");
const ALLOWED_PRODUCT_TYPES = ["physical", "digital", "in_game"];
const ALLOWED_DISCOUNT_TYPES = ["percent", "flat"];

const collectFiles = (req) => {
    if (Array.isArray(req.files)) return req.files;
    if (req.file) return [req.file];
    const obj = req.files || {};
    return [
        ...(obj.media || []),
        ...(obj.images || []),
        ...(obj.image || []),
        ...(obj.videos || []),
        ...(obj.video || []),
        ...(obj.file || [])
    ];
};

const formatMediaList = (req, files) => {
    const baseUrl = `${req.protocol}://${req.get("host")}`;
    return files.map((file) => ({
        url: `${baseUrl}/uploads/products/${file.filename}`,
        type: file.mimetype.startsWith("video/") ? "video" : "image",
        filename: file.filename
    }));
};

const removeFilesFromDisk = (mediaList = []) => {
    for (const item of mediaList) {
        if (!item?.filename) continue;
        const safeName = path.basename(item.filename);
        const filePath = path.join(UPLOAD_DIR, safeName);
        if (fs.existsSync(filePath)) {
            fs.unlink(filePath, () => {});
        }
    }
};

const calculateFinalPrice = (price, discount, discountType) => {
    if (discountType === "percent") {
        const pct = Math.min(100, Math.max(0, discount));
        return Number((price - (price * pct) / 100).toFixed(2));
    }
    return Number(Math.max(0, price - discount).toFixed(2));
};

const parseOptionalNumber = (val) => {
    if (val === undefined || val === null || String(val).trim() === "") return null;
    const num = Number(val);
    return Number.isFinite(num) ? num : NaN;
};

const parsePricing = (rawPricing) => {
    let parsed = rawPricing;

    if (typeof rawPricing === "string") {
        try {
            parsed = JSON.parse(rawPricing);
        } catch {
            return { error: "pricing must be a valid JSON array" };
        }
    }

    if (!Array.isArray(parsed) || parsed.length === 0) {
        return { error: "pricing must be a non-empty array with currency and price" };
    }

    const normalized = [];
    const seenCurrencies = new Set();

    for (const item of parsed) {
        const currencyCode = String(item?.currency || "").trim().toUpperCase();
        if (!currencyCode) {
            return { error: "Each pricing entry must include a valid currency code" };
        }
        if (seenCurrencies.has(currencyCode)) {
            return { error: `Duplicate currency in pricing: ${currencyCode}` };
        }

        const priceNum = parseOptionalNumber(item?.price);
        if (priceNum === null || Number.isNaN(priceNum) || priceNum < 0) {
            return { error: `Invalid price for currency ${currencyCode}` };
        }

        const discountNum = parseOptionalNumber(item?.discount) ?? 0;
        if (Number.isNaN(discountNum) || discountNum < 0) {
            return { error: `Invalid discount for currency ${currencyCode}` };
        }

        const discountType = String(item?.discount_type || "percent").toLowerCase();
        if (!ALLOWED_DISCOUNT_TYPES.includes(discountType)) {
            return {
                error: `discount_type for ${currencyCode} must be one of: ${ALLOWED_DISCOUNT_TYPES.join(", ")}`
            };
        }

        if (discountType === "percent" && discountNum > 100) {
            return { error: `Percentage discount for ${currencyCode} cannot exceed 100` };
        }

        seenCurrencies.add(currencyCode);
        normalized.push({
            currency: currencyCode,
            price: Number(priceNum.toFixed(2)),
            discount: Number(discountNum.toFixed(2)),
            discount_type: discountType,
            final_price: calculateFinalPrice(priceNum, discountNum, discountType)
        });
    }

    return {
        currencies: Array.from(seenCurrencies),
        pricing: normalized
    };
};

// =====================================================
// 1. ADD PRODUCT
// POST /api/ecommerce/products
// =====================================================
const addProduct = async (req, res) => {
    const files = collectFiles(req);
    const mediaList = formatMediaList(req, files);

    try {
        const {
            name,
            product_type = "physical",
            description = "",
            pricing,
            category,
            quantity = 0,
            country
        } = req.body;

        if (!name?.trim() || !category?.trim() || !country?.trim()) {
            removeFilesFromDisk(mediaList);
            return res.status(400).json({
                success: false,
                message: "name, category, and country are required"
            });
        }

        const quantityNum = parseOptionalNumber(quantity) ?? 0;
        if (Number.isNaN(quantityNum) || !Number.isInteger(quantityNum) || quantityNum < 0) {
            removeFilesFromDisk(mediaList);
            return res.status(400).json({
                success: false,
                message: "quantity must be a non-negative integer"
            });
        }

        const normalizedType = String(product_type).toLowerCase();
        if (!ALLOWED_PRODUCT_TYPES.includes(normalizedType)) {
            removeFilesFromDisk(mediaList);
            return res.status(400).json({
                success: false,
                message: `product_type must be one of: ${ALLOWED_PRODUCT_TYPES.join(", ")}`
            });
        }

        const pricingResult = parsePricing(pricing);
        if (pricingResult.error) {
            removeFilesFromDisk(mediaList);
            return res.status(400).json({
                success: false,
                message: pricingResult.error
            });
        }

        const product_uid = `PROD-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;

        const product = await createProduct({
            product_uid,
            created_by: req.user?.id || null,
            name: name.trim(),
            product_type: normalizedType,
            description: String(description).trim(),
            media: mediaList,
            currencies: pricingResult.currencies,
            pricing: pricingResult.pricing,
            category: category.trim(),
            quantity: quantityNum,
            country: country.trim()
        });

        const io = req.app.get("io");
        if (io) {
            io.emit("product_created", product);
        }

        return res.status(201).json({
            success: true,
            message: "Product created successfully",
            data: product
        });
    } catch (error) {
        removeFilesFromDisk(mediaList);
        console.error("addProduct error:", error.message);
        return res.status(500).json({
            success: false,
            message: "Failed to create product",
            error: error.message
        });
    }
};

// =====================================================
// 2. GET ALL PRODUCTS
// GET /api/ecommerce/products?category=&country=&currency=&product_type=&search=&is_active=&limit=20&offset=0
// =====================================================
const viewAllProducts = async (req, res) => {
    try {
        const { category, country, currency, product_type, search, is_active } = req.query;
        const limit = Math.min(100, parseInt(req.query.limit, 10) || 20);
        const offset = Math.max(0, parseInt(req.query.offset, 10) || 0);

        let activeFilter;
        if (is_active === "true") activeFilter = true;
        else if (is_active === "false") activeFilter = false;

        const products = await getAllProducts({
            category,
            country,
            currency,
            product_type,
            search,
            is_active: activeFilter,
            limit,
            offset
        });

        return res.status(200).json({
            success: true,
            message: "Products fetched successfully",
            count: products.length,
            data: products
        });
    } catch (error) {
        console.error("viewAllProducts error:", error.message);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch products",
            error: error.message
        });
    }
};

// =====================================================
// 3. GET SINGLE PRODUCT
// GET /api/ecommerce/products/:product_uid
// =====================================================
const viewProductByUid = async (req, res) => {
    try {
        const { product_uid } = req.params;
        const product = await getProductByUid(product_uid);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Product fetched successfully",
            data: product
        });
    } catch (error) {
        console.error("viewProductByUid error:", error.message);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch product",
            error: error.message
        });
    }
};

// =====================================================
// 4. EDIT PRODUCT
// PUT /api/ecommerce/products/:product_uid
// =====================================================
const editProduct = async (req, res) => {
    const files = collectFiles(req);
    const uploadedMedia = formatMediaList(req, files);

    try {
        const { product_uid } = req.params;
        const existing = await getProductByUid(product_uid);

        if (!existing) {
            removeFilesFromDisk(uploadedMedia);
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        const quantityNum =
            req.body.quantity !== undefined
                ? parseOptionalNumber(req.body.quantity)
                : Number(existing.quantity);

        if (quantityNum === null || Number.isNaN(quantityNum) || !Number.isInteger(quantityNum) || quantityNum < 0) {
            removeFilesFromDisk(uploadedMedia);
            return res.status(400).json({
                success: false,
                message: "quantity must be a non-negative integer"
            });
        }

        const productType =
            req.body.product_type !== undefined
                ? String(req.body.product_type).toLowerCase()
                : existing.product_type;

        if (!ALLOWED_PRODUCT_TYPES.includes(productType)) {
            removeFilesFromDisk(uploadedMedia);
            return res.status(400).json({
                success: false,
                message: `product_type must be one of: ${ALLOWED_PRODUCT_TYPES.join(", ")}`
            });
        }

        let finalPricing = Array.isArray(existing.pricing) ? existing.pricing : [];
        let finalCurrencies = Array.isArray(existing.currencies) ? existing.currencies : [];

        if (req.body.pricing !== undefined) {
            const pricingResult = parsePricing(req.body.pricing);
            if (pricingResult.error) {
                removeFilesFromDisk(uploadedMedia);
                return res.status(400).json({
                    success: false,
                    message: pricingResult.error
                });
            }
            finalPricing = pricingResult.pricing;
            finalCurrencies = pricingResult.currencies;
        }

        const replaceMedia = String(req.body.replace_media) === "true";
        const existingMedia = Array.isArray(existing.media) ? existing.media : [];
        const finalMedia =
            uploadedMedia.length > 0
                ? replaceMedia
                    ? uploadedMedia
                    : [...existingMedia, ...uploadedMedia]
                : existingMedia;

        const isActive =
            req.body.is_active !== undefined
                ? String(req.body.is_active) === "true" || req.body.is_active === true
                : existing.is_active;

        const updated = await updateProduct(product_uid, {
            name: req.body.name !== undefined ? req.body.name.trim() : existing.name,
            product_type: productType,
            description:
                req.body.description !== undefined
                    ? String(req.body.description).trim()
                    : existing.description,
            media: finalMedia,
            currencies: finalCurrencies,
            pricing: finalPricing,
            category:
                req.body.category !== undefined ? req.body.category.trim() : existing.category,
            quantity: quantityNum,
            country:
                req.body.country !== undefined ? req.body.country.trim() : existing.country,
            is_active: isActive
        });

        if (uploadedMedia.length > 0 && replaceMedia) {
            removeFilesFromDisk(existingMedia);
        }

        const io = req.app.get("io");
        if (io) {
            io.emit("product_updated", updated);
        }

        return res.status(200).json({
            success: true,
            message: "Product updated successfully",
            data: updated
        });
    } catch (error) {
        removeFilesFromDisk(uploadedMedia);
        console.error("editProduct error:", error.message);
        return res.status(500).json({
            success: false,
            message: "Failed to update product",
            error: error.message
        });
    }
};

// =====================================================
// 5. DELETE PRODUCT
// DELETE /api/ecommerce/products/:product_uid
// =====================================================
const removeProduct = async (req, res) => {
    try {
        const { product_uid } = req.params;
        const deleted = await deleteProduct(product_uid);

        if (!deleted) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        removeFilesFromDisk(Array.isArray(deleted.media) ? deleted.media : []);

        const io = req.app.get("io");
        if (io) {
            io.emit("product_deleted", { product_uid: deleted.product_uid });
        }

        return res.status(200).json({
            success: true,
            message: "Product deleted successfully",
            data: deleted
        });
    } catch (error) {
        console.error("removeProduct error:", error.message);
        return res.status(500).json({
            success: false,
            message: "Failed to delete product",
            error: error.message
        });
    }
};

module.exports = {
    addProduct,
    viewAllProducts,
    viewProductByUid,
    editProduct,
    removeProduct
};