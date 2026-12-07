// // middleware/uploadChatMedia.js
// const multer = require("multer");
// const path = require("path");
// const fs = require("fs");

// const uploadDir = path.join(__dirname, "../uploads/chat");

// if (!fs.existsSync(uploadDir)) {
//     fs.mkdirSync(uploadDir, { recursive: true });
// }

// const storage = multer.diskStorage({
//     destination: (req, file, cb) => {
//         cb(null, uploadDir);
//     },
//     filename: (req, file, cb) => {
//         const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
//         cb(null, `chat-${uniqueSuffix}${path.extname(file.originalname)}`);
//     }
// });

// const fileFilter = (req, file, cb) => {
//     const allowedExt = /jpeg|jpg|png|webp|gif|mp3|wav|ogg|m4a|aac|webm|mp4|mov|avi|mkv|pdf|doc|docx|txt|zip/;
//     const allowedMime = /image|audio|video|pdf|msword|officedocument|text|zip|octet-stream/;

//     const extValid = allowedExt.test(path.extname(file.originalname).toLowerCase());
//     const mimeValid = allowedMime.test(file.mimetype);

//     if (extValid && mimeValid) {
//         cb(null, true);
//     } else {
//         cb(new Error("Unsupported file type for chat media"));
//     }
// };

// const uploadChatMedia = multer({
//     storage,
//     limits: { fileSize: 25 * 1024 * 1024 }, // 25MB limit for voice/video/files
//     fileFilter
// });

// module.exports = uploadChatMedia;


const multer = require("multer");
const path = require("path");
const fs = require("fs");

const uploadDir = path.join(__dirname, "../uploads/chat");
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
        const ext = path.extname(file.originalname) || ".m4a";
        cb(null, `chat-media-${uniqueSuffix}${ext}`);
    }
});

const fileFilter = (req, file, cb) => {
    const allowedMimeTypes = [
        // Audio / Voice Note formats
        "audio/mpeg",
        "audio/mp3",
        "audio/wav",
        "audio/wave",
        "audio/x-wav",
        "audio/m4a",
        "audio/x-m4a",
        "audio/mp4",
        "audio/aac",
        "audio/ogg",
        "audio/webm",
        "application/octet-stream",
        // Image, Video & Document formats
        "image/jpeg",
        "image/png",
        "image/webp",
        "image/gif",
        "video/mp4",
        "video/quicktime",
        "application/pdf"
    ];

    if (allowedMimeTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error(`Unsupported file type: ${file.mimetype}`), false);
    }
};

const uploadChatMedia = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 25 * 1024 * 1024 // 25 MB max
    }
});

module.exports = uploadChatMedia;