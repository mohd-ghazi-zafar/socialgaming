// // // routes/AuthRoutes.js
// // const express = require("express");
// // const router = express.Router();

// // const {
// //     sendPhoneOtp,
// //     signupWithPhone,
// //     loginWithUniqueId,
// //     socialAuth,
// //     viewAllUsers,
// //     editUser,
// //     removeUser,
// //     getMyProfile
// // } = require("../controller/signupController");
// // const uploadProfile = require("../middleware/uploadporfile");
// // const { verifyToken, authorizeRoles } = require("../middleware/jwtauthication");



// // // PHONE SIGNUP STEP 1: GENERATE 6-DIGIT OTP
// // router.post("/auth/phone/send-otp", sendPhoneOtp);

// // // PHONE SIGNUP STEP 2: VERIFY OTP, UPLOAD PROFILE & CREATE ACCOUNT
// // router.post("/auth/phone/signup", uploadProfile.single("profile"), signupWithPhone);

// // // LOGIN USING GENERATED UNIQUE ID & PASSWORD
// // router.post("/auth/login", loginWithUniqueId);

// // // SOCIAL SIGNUP / LOGIN (GOOGLE, APPLE, FACEBOOK, SNAPCHAT)
// // router.post("/auth/social", socialAuth);

// // // EDIT PHONE SIGNUP
// // router.put("/auth/users/update/:id", verifyToken, uploadProfile.single("profile"), editUser);

// // // DELETE ACCOUNT
// // router.delete("/auth/users/delete/:id", verifyToken, authorizeRoles("admin"), removeUser);

// // // VIEW USER
// // router.get("/all_user",verifyToken,viewAllUsers)

// // // GET MY PROFILE
// // router.get("/auth/users/me", verifyToken, getMyProfile);





// // module.exports = router;


// // routes/AuthRoutes.js
// const express = require("express");
// const router = express.Router();

// const {
//     sendPhoneOtp,
//     signupWithPhone,
//     loginWithUniqueId,
//     socialAuth,
//     viewAllUsers,
//     editUser,
//     removeUser,
//     getMyProfile,
//     completeProfile,
//     sendAdminOtp,
//     registerAdmin,
//     loginAdmin,
//     changeUserRole,
//     viewUsersByRole
// } = require("../controller/signupController");

// const uploadProfile = require("../middleware/uploadporfile");
// const { verifyToken, authorizeRoles } = require("../middleware/jwtauthication");

// // =====================================================
// // USER AUTH & PROFILE ROUTES
// // =====================================================

// // PHONE SIGNUP STEP 1: GENERATE 6-DIGIT OTP
// router.post("/auth/phone/send-otp", sendPhoneOtp);

// // PHONE SIGNUP STEP 2: VERIFY OTP, UPLOAD PROFILE & CREATE ACCOUNT
// router.post("/auth/phone/signup", uploadProfile.single("profile"), signupWithPhone);

// // LOGIN USING GENERATED UNIQUE ID OR PHONE & PASSWORD
// router.post("/auth/login", loginWithUniqueId);

// // SOCIAL SIGNUP / LOGIN (GOOGLE, APPLE, FACEBOOK, SNAPCHAT)
// router.post("/auth/social", socialAuth);

// // GET MY PROFILE
// router.get("/auth/users/me", verifyToken, getMyProfile);

// // COMPLETE USER PROFILE (self_introduction, my_hometown, residency)
// router.put("/auth/users/complete-profile", verifyToken, completeProfile);

// // EDIT USER
// router.put("/auth/users/update/:id", verifyToken, uploadProfile.single("profile"), editUser);

// // VIEW ALL USERS
// router.get("/all_user", verifyToken, viewAllUsers);

// // DELETE ACCOUNT (ADMIN ONLY)
// router.delete("/auth/users/delete/:id", verifyToken, authorizeRoles("admin"), removeUser);

// // =====================================================
// // ADMIN AUTH & ROLE MANAGEMENT ROUTES
// // =====================================================

// // ADMIN STEP 1: SEND 6-DIGIT OTP (FOR REGISTRATION OR LOGIN)
// router.post("/auth/admin/send-otp", sendAdminOtp);

// // ADMIN STEP 2: REGISTER ADMIN WITH PHONE + OTP
// router.post("/auth/admin/register", registerAdmin);

// // ADMIN LOGIN WITH PHONE + OTP (RETURNS ADMIN JWT)
// router.post("/auth/admin/login", loginAdmin);

// // ADMIN: UPDATE USER ROLE (user, agent, coin, support)
// router.put("/auth/admin/users/role/:id", verifyToken, authorizeRoles("admin"), changeUserRole);

// // ADMIN: GET USERS BY ROLE
// router.get("/auth/admin/users/role/:role", verifyToken, authorizeRoles("admin"), viewUsersByRole);

// module.exports = router;


// routes/AuthRoutes.js
const express = require("express");
const router = express.Router();

const {
    sendPhoneOtp,
    signupWithPhone,
    loginWithUniqueId,
    socialAuth,
    viewAllUsers,
    editUser,
    removeUser,
    getMyProfile,
    completeProfile
} = require("../controller/signupController");

const uploadAdmin = require("../middleware/uploadAdmin");
const { verifyToken, authorizeRoles } = require("../middleware/jwtauthication");

// =====================================================
// USER AUTH & PROFILE ROUTES
// =====================================================

// PHONE SIGNUP STEP 1: GENERATE 6-DIGIT OTP
router.post("/auth/phone/send-otp", sendPhoneOtp);

// PHONE SIGNUP STEP 2: VERIFY OTP, UPLOAD PROFILE & CREATE ACCOUNT
router.post("/auth/phone/signup", uploadAdmin.single("profile"), signupWithPhone);

// LOGIN USING GENERATED UNIQUE ID OR PHONE & PASSWORD
router.post("/auth/login", loginWithUniqueId);

// SOCIAL SIGNUP / LOGIN (GOOGLE, APPLE, FACEBOOK, SNAPCHAT)
router.post("/auth/social", socialAuth);

// GET MY PROFILE
router.get("/auth/users/me", verifyToken, getMyProfile);

// COMPLETE USER PROFILE (self_introduction, my_hometown, residency)
router.put("/auth/users/complete-profile", verifyToken, completeProfile);

// EDIT USER
router.put("/auth/users/update/:id", verifyToken, uploadAdmin.single("profile"), editUser);

// VIEW ALL USERS
router.get("/all_user", verifyToken, viewAllUsers);

// DELETE ACCOUNT (ADMIN ONLY)
router.delete("/auth/users/delete/:id", verifyToken, authorizeRoles("admin"), removeUser);

module.exports = router;