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
    getMyProfile
} = require("../controller/signupController");
const uploadProfile = require("../middleware/uploadporfile");
const { verifyToken, authorizeRoles } = require("../middleware/jwtauthication");



// PHONE SIGNUP STEP 1: GENERATE 6-DIGIT OTP
router.post("/auth/phone/send-otp", sendPhoneOtp);

// PHONE SIGNUP STEP 2: VERIFY OTP, UPLOAD PROFILE & CREATE ACCOUNT
router.post("/auth/phone/signup", uploadProfile.single("profile"), signupWithPhone);

// LOGIN USING GENERATED UNIQUE ID & PASSWORD
router.post("/auth/login", loginWithUniqueId);

// SOCIAL SIGNUP / LOGIN (GOOGLE, APPLE, FACEBOOK, SNAPCHAT)
router.post("/auth/social", socialAuth);

// EDIT PHONE SIGNUP
router.put("/auth/users/update/:id", verifyToken, uploadProfile.single("profile"), editUser);

// DELETE ACCOUNT
router.delete("/auth/users/delete/:id", verifyToken, authorizeRoles("admin"), removeUser);

// VIEW USER
router.get("/all_user",verifyToken,viewAllUsers)

// GET MY PROFILE
router.get("/auth/users/me", verifyToken, getMyProfile);





module.exports = router;