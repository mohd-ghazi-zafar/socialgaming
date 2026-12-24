// middleware/uploadProduct.js
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");

const UPLOAD_DIR = path.join(__dirname, "../uploads/products");
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const ALLOWED_EXTENSIONS = {
    ".jpg": "image",
    ".jpeg": "image",
    ".png": "image",
    ".webp": "image",
    ".mp4": "video",
    ".webm": "video",
    ".mov": "video",
    ".mkv": "video"
};

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, UPLOAD_DIR);
    },
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname).toLowerCase();
        const uniqueName = `prod-${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`;
        cb(null, uniqueName);
    }
});

const fileFilter = (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const isAllowedExt = Boolean(ALLOWED_EXTENSIONS[ext]);
    const isAllowedMime =
        file.mimetype.startsWith("image/") || file.mimetype.startsWith("video/");

    if (isAllowedExt && isAllowedMime) {
        return cb(null, true);
    }
    return cb(
        new Error("Only images (jpg, jpeg, png, webp) and videos (mp4, webm, mov, mkv) are allowed"),
        false
    );
};

const uploadProduct = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 50 * 1024 * 1024, // 50 MB per file (adjust if larger videos are needed)
        files: 6,
        fields: 30
    }
});

// Accepts common field names so frontend mismatches don't trigger LIMIT_UNEXPECTED_FILE
const uploadProductMedia = (req, res, next) => {
    const handler = uploadProduct.fields([
        { name: "media", maxCount: 6 },
        { name: "images", maxCount: 6 },
        { name: "image", maxCount: 6 },
        { name: "videos", maxCount: 6 },
        { name: "video", maxCount: 6 },
        { name: "file", maxCount: 6 }
    ]);

    handler(req, res, (err) => {
        if (!err) return next();
        return res.status(400).json({
            success: false,
            message: err.message || "File upload error",
            code: err.code || "UPLOAD_ERROR"
        });
    });
};

module.exports = uploadProductMedia;