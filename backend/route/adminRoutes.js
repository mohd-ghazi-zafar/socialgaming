const express = require("express");
const {
    viewAllReports,
    viewReportById,
    changeReportStatus,
    toggleUserBan,
    checkUserBanAndReports,
    removeReport
} = require("../controller/UserProfile/reportController");

const {
    viewAllUsers
} = require("../controller/signupController");

const {
    addBanner,
    editBanner,
    removeBanner
} = require("../controller/bannerController");
const { verifyToken, authorizeRoles } = require("../middleware/jwtauthication");

const { viewAllRooms, editRoom, removeRoom } = require("../controller/Room/roomControllers")

const {
    addProduct,
    viewAllProducts,
    viewProductByUid,
    editProduct,
    removeProduct
} = require("../e-commerce/controller/productController");


const {
    addBankEntry,
    viewAllBankEntries,
    viewBankEntriesByUser,
    viewTotalBalance,
    viewAgentCreatedCoins,
    viewBankEntryByUid,
    editBankEntry,
    removeBankEntry
} = require("../bank/controller/createcoinController");

const uploadProductMedia = require("../middleware/uploadproduct");


const uploadBanner = require("../middleware/uploadbanner"); // Multer middleware saving to uploads/banners

const router = express.Router();

// =====================================================
// ADMIN ROUTES REPORT ROUTES
// =====================================================

// GET ALL REPORTS (OPTIONAL QUERY: ?status=pending) - SHOWS REPORT COUNT & BAN STATUS
router.get("/report/all", verifyToken, authorizeRoles("admin"), viewAllReports);

// CHECK BAN STATUS & TOTAL REPORT COUNT OF A USER
router.get("/report/user-status/:userId", verifyToken, authorizeRoles("admin"), checkUserBanAndReports);

// BAN OR UNBAN A REPORTED USER (Body: { "is_banned": true })
router.put("/report/ban/:userId", verifyToken, authorizeRoles("admin"), toggleUserBan);

// UPDATE REPORT STATUS & OPTIONAL BAN FIELD (Body: { "status": "resolved", "is_banned": true })
router.put("/report/status/:reportId", verifyToken, authorizeRoles("admin"), changeReportStatus);

// GET SINGLE REPORT BY ID
router.get("/report/:reportId", verifyToken, authorizeRoles("admin"), viewReportById);

// DELETE REPORT BY ID
router.delete("/report/:reportId", verifyToken, authorizeRoles("admin"), removeReport);



// =====================================================
// ADMIN ROUTES USER ROUTES
// =====================================================

// ROLE-PROTECTED ROUTE (ADMIN ONLY)
router.get("/auth/users", verifyToken, authorizeRoles("admin"), viewAllUsers);




// =====================================================
// ADMIN ROUTES BANNER ROUTES
// =====================================================

// Admin Routes
router.post("/create-banner", verifyToken, authorizeRoles("admin"), uploadBanner.single("banner_image"), addBanner);
router.put("/edit-banner/:id", verifyToken, authorizeRoles("admin"), uploadBanner.single("banner_image"), editBanner);
router.delete("/delete-banner/:id", verifyToken, authorizeRoles("admin"), removeBanner);



// // =====================================================
// // ADMIN ROUTES ROOM 
// // =====================================================

// router.get("/room/list", verifyToken, authorizeRoles("admin"), viewAllRooms); 
// router.put("/:id", verifyToken, editRoom); 
// router.delete("/:id", verifyToken, removeRoom);

router.get("/room/allrooms", verifyToken, authorizeRoles("admin"), viewAllRooms);                 // GET    /api/rooms

router.put("/room/update/:room_uid", verifyToken, authorizeRoles("admin"), editRoom);            // PUT    /api/rooms/:room_uid

router.delete("/room/delete/:room_uid", verifyToken, authorizeRoles("admin"), removeRoom);     // DELETE /api/rooms/:room_uid


// // =====================================================
// // ADMIN ROUTES PRODUCTS
// // =====================================================


router.post("/products/create", verifyToken, authorizeRoles("admin"), uploadProductMedia, addProduct);
router.get("/products/all", verifyToken, authorizeRoles("admin"), viewAllProducts);
router.get("/products/per/:product_uid", verifyToken, authorizeRoles("admin"), viewProductByUid);;
router.put("/products/update/:product_uid", verifyToken, authorizeRoles("admin"), uploadProductMedia, editProduct);
router.delete("/products/delete/:product_uid", verifyToken, authorizeRoles("admin"), removeProduct);




router.post("/coin/create", verifyToken, authorizeRoles("admin"), addBankEntry);

router.get("/coin/view", verifyToken, authorizeRoles("admin"), viewAllBankEntries);

router.get("/coin/total-balance", verifyToken, authorizeRoles("admin"), viewTotalBalance);


router.get("/coin/agent/:user_id", verifyToken, authorizeRoles("admin"), viewAgentCreatedCoins);


router.get("/coin/user/:user_id", verifyToken, authorizeRoles("admin"), viewBankEntriesByUser);


router.get("/bank/:bank_uid", verifyToken, authorizeRoles("admin"), viewBankEntryByUid);
router.put("/bank/:bank_uid", verifyToken, authorizeRoles("admin"), editBankEntry);
router.delete("/bank/:bank_uid", verifyToken, authorizeRoles("admin"), removeBankEntry);

module.exports = router;