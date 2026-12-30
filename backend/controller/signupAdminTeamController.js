// controller/AdminTeamController.js
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");

const {
    createAdmin,
    findAdminForLogin,
    getAdminById
} = require("../module/signupAdminModule");

const {
    createTeamMember,
    findTeamMemberForLogin,
    updateTeamApprovalStatus,
    getAllTeamMembers,
    getTeamMemberById,
    deleteTeamMember
} = require("../module/signupTeamModule");

const JWT_SECRET = process.env.JWT_SECRET || "your_jwt_secret_key";
const ALLOWED_TEAM_ROLES = ["agent", "support", "management"];

const generateUid = (prefix) => {
    const year = new Date().getFullYear();
    const randomDigits = crypto.randomInt(100000, 999999);
    return `${prefix}-${randomDigits}-${year}`;
};

const signToken = (payload) => jwt.sign(payload, JWT_SECRET);

// =====================================================
// 1. ADMIN SIMPLE SIGNUP (NO OTP)
// POST /api/admin/signup
// Body: { name, email?, phone_number?, password, confirm_password? }
// =====================================================
const adminSignup = async (req, res) => {
    try {
        const { name, email, phone_number, password, confirm_password } = req.body;

        if (!name || !password || (!email && !phone_number)) {
            return res.status(400).json({
                message: "name, password, and either email or phone_number are required"
            });
        }

        if (confirm_password !== undefined && password !== confirm_password) {
            return res.status(400).json({
                message: "Password and confirm password do not match"
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                message: "Password must be at least 6 characters long"
            });
        }

        const password_hash = await bcrypt.hash(password, 10);
        const admin_uid = generateUid("ADM");

        const admin = await createAdmin({
            admin_uid,
            name: name.trim(),
            email: email ? email.trim().toLowerCase() : null,
            phone_number: phone_number ? String(phone_number).trim() : null,
            password_hash
        });

        const token = signToken({
            id: admin.id,
            admin_uid: admin.admin_uid,
            role: admin.role
        });

        return res.status(201).json({
            message: "Admin registered successfully",
            token,
            admin
        });
    } catch (err) {
        console.error("adminSignup error:", err.message);

        if (err.code === "23505") {
            return res.status(400).json({
                message: "Admin with this email or phone number already exists"
            });
        }

        return res.status(500).json({ message: "Server error", error: err.message });
    }
};

// =====================================================
// 2. ADMIN SIMPLE LOGIN (NO OTP)
// POST /api/admin/login
// Body: { identifier (email / phone_number / admin_uid), password }
// =====================================================
const adminLogin = async (req, res) => {
    try {
        const { identifier, email, phone_number, password } = req.body;
        const loginKey = (identifier || email || phone_number || "").toString().trim();

        if (!loginKey || !password) {
            return res.status(400).json({
                message: "Email/phone/admin_uid and password are required"
            });
        }

        const admin = await findAdminForLogin(loginKey.toLowerCase()) ||
                      await findAdminForLogin(loginKey);

        if (!admin) {
            return res.status(404).json({ message: "Admin account not found" });
        }

        if (!admin.is_active) {
            return res.status(403).json({ message: "Admin account is deactivated" });
        }

        const isValid = await bcrypt.compare(password, admin.password_hash);
        if (!isValid) {
            return res.status(401).json({ message: "Invalid password" });
        }

        const token = signToken({
            id: admin.id,
            admin_uid: admin.admin_uid,
            role: admin.role
        });

        const { password_hash, ...safeAdmin } = admin;

        return res.status(200).json({
            message: "Admin login successful",
            token,
            admin: safeAdmin
        });
    } catch (err) {
        console.error("adminLogin error:", err.message);
        return res.status(500).json({ message: "Server error", error: err.message });
    }
};

// =====================================================
// 3. GET ADMIN PROFILE
// GET /api/admin/me
// =====================================================
const getAdminProfile = async (req, res) => {
    try {
        const admin = await getAdminById(req.user.id);
        if (!admin) {
            return res.status(404).json({ message: "Admin not found" });
        }
        return res.status(200).json({ message: "Admin profile fetched", admin });
    } catch (err) {
        console.error("getAdminProfile error:", err.message);
        return res.status(500).json({ message: "Server error", error: err.message });
    }
};

// =====================================================
// 4. TEAM MEMBER SIGNUP (AGENT / SUPPORT / MANAGEMENT)
// POST /api/team/signup
// Form-Data: name, phone_number, password, confirm_password, role, country, home_town, tribe, profile (file)
// =====================================================
const teamSignup = async (req, res) => {
    try {
        const {
            name,
            phone_number,
            password,
            confirm_password,
            role,
            country,
            home_town,
            tribe
        } = req.body;

        if (!name || !phone_number || !password || !role || !country || !home_town || !tribe) {
            return res.status(400).json({
                message: "name, phone_number, password, role, country, home_town, and tribe are required"
            });
        }

        const normalizedRole = role.trim().toLowerCase();
        if (!ALLOWED_TEAM_ROLES.includes(normalizedRole)) {
            return res.status(400).json({
                message: `Invalid role. Allowed roles: ${ALLOWED_TEAM_ROLES.join(", ")}`
            });
        }

        if (confirm_password !== undefined && password !== confirm_password) {
            return res.status(400).json({
                message: "Password and confirm password do not match"
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                message: "Password must be at least 6 characters long"
            });
        }

        let profileImageUrl = null;
        if (req.file) {
            const baseUrl = `${req.protocol}://${req.get("host")}`;
            profileImageUrl = `${baseUrl}/uploads/profiles/${req.file.filename}`;
        }

        const password_hash = await bcrypt.hash(password, 10);
        const prefix = normalizedRole === "agent" ? "AGT" : normalizedRole === "support" ? "SUP" : "MGT";
        const team_uid = generateUid(prefix);

        const member = await createTeamMember({
            team_uid,
            name: name.trim(),
            phone_number: String(phone_number).trim(),
            password_hash,
            role: normalizedRole,
            country: country.trim(),
            home_town: home_town.trim(),
            tribe: tribe.trim(),
            profile_image: profileImageUrl
        });

        return res.status(201).json({
            message: "Team signup submitted. Wait for admin approval before logging in.",
            member
        });
    } catch (err) {
        console.error("teamSignup error:", err.message);

        if (err.code === "23505") {
            return res.status(400).json({
                message: "Phone number is already registered in team management"
            });
        }

        return res.status(500).json({ message: "Server error", error: err.message });
    }
};

// =====================================================
// 5. TEAM MEMBER LOGIN (ONLY ALLOWED AFTER ADMIN APPROVAL)
// POST /api/team/login
// Body: { identifier (phone_number or team_uid), password }
// =====================================================
const teamLogin = async (req, res) => {
    try {
        const { identifier, phone_number, password } = req.body;
        const loginKey = (identifier || phone_number || "").toString().trim();

        if (!loginKey || !password) {
            return res.status(400).json({
                message: "Phone number (or team_uid) and password are required"
            });
        }

        const member = await findTeamMemberForLogin(loginKey);

        if (!member) {
            return res.status(404).json({ message: "Team member account not found" });
        }

        if (member.approval_status === "pending") {
            return res.status(403).json({
                message: "Your account is pending admin approval"
            });
        }

        if (member.approval_status === "rejected") {
            return res.status(403).json({
                message: "Your account was rejected by admin",
                reason: member.rejection_reason || null
            });
        }

        if (!member.is_active) {
            return res.status(403).json({ message: "Your account is deactivated" });
        }

        const isValid = await bcrypt.compare(password, member.password_hash);
        if (!isValid) {
            return res.status(401).json({ message: "Invalid password" });
        }

        const token = signToken({
            id: member.id,
            team_uid: member.team_uid,
            role: member.role
        });

        const { password_hash, ...safeMember } = member;

        return res.status(200).json({
            message: "Team login successful",
            token,
            member: safeMember
        });
    } catch (err) {
        console.error("teamLogin error:", err.message);
        return res.status(500).json({ message: "Server error", error: err.message });
    }
};

// =====================================================
// 6. ADMIN: APPROVE OR REJECT A TEAM MEMBER
// PUT /api/admin/team/approval/:id
// Body: { status: "approved" | "rejected", rejection_reason? }
// =====================================================
const approveOrRejectTeamMember = async (req, res) => {
    try {
        const identifier = req.params.id?.trim();
        const { status, rejection_reason } = req.body;

        if (!status || !["approved", "rejected"].includes(status.toLowerCase())) {
            return res.status(400).json({
                message: "status must be 'approved' or 'rejected'"
            });
        }

        const updated = await updateTeamApprovalStatus(identifier, {
            status: status.toLowerCase(),
            adminId: req.user.id,
            rejectionReason: rejection_reason || null
        });

        if (!updated) {
            return res.status(404).json({ message: "Team member not found" });
        }

        return res.status(200).json({
            message: `Team member ${updated.approval_status} successfully`,
            member: updated
        });
    } catch (err) {
        console.error("approveOrRejectTeamMember error:", err.message);
        return res.status(500).json({ message: "Server error", error: err.message });
    }
};

// =====================================================
// 7. ADMIN: VIEW ALL TEAM MEMBERS (OPTIONAL ?role=agent&approval_status=pending)
// GET /api/admin/team
// =====================================================
const viewAllTeamMembers = async (req, res) => {
    try {
        const { role, approval_status } = req.query;
        const members = await getAllTeamMembers({
            role: role ? role.toLowerCase() : undefined,
            approval_status: approval_status ? approval_status.toLowerCase() : undefined
        });

        return res.status(200).json({
            message: "Team members fetched successfully",
            count: members.length,
            members
        });
    } catch (err) {
        console.error("viewAllTeamMembers error:", err.message);
        return res.status(500).json({ message: "Server error", error: err.message });
    }
};

// =====================================================
// 8. TEAM MEMBER: GET MY PROFILE
// GET /api/team/me
// =====================================================
const getMyTeamProfile = async (req, res) => {
    try {
        const member = await getTeamMemberById(req.user.id);
        if (!member) {
            return res.status(404).json({ message: "Team member not found" });
        }
        return res.status(200).json({ message: "Profile fetched successfully", member });
    } catch (err) {
        console.error("getMyTeamProfile error:", err.message);
        return res.status(500).json({ message: "Server error", error: err.message });
    }
};

// =====================================================
// 9. ADMIN: DELETE TEAM MEMBER
// DELETE /api/admin/team/:id
// =====================================================
const removeTeamMember = async (req, res) => {
    try {
        const deleted = await deleteTeamMember(req.params.id?.trim());
        if (!deleted) {
            return res.status(404).json({ message: "Team member not found" });
        }
        return res.status(200).json({
            message: "Team member deleted successfully",
            member: deleted
        });
    } catch (err) {
        console.error("removeTeamMember error:", err.message);
        return res.status(500).json({ message: "Server error", error: err.message });
    }
};

module.exports = {
    adminSignup,
    adminLogin,
    getAdminProfile,
    teamSignup,
    teamLogin,
    approveOrRejectTeamMember,
    viewAllTeamMembers,
    getMyTeamProfile,
    removeTeamMember
};