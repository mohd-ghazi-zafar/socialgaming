// ghazi edited - room video mp4 downloader/resolver using yt-dlp
const express = require("express");
const router = express.Router();
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { execFile } = require("child_process");

const VIDEO_DIR = path.join(__dirname, "..", "uploads", "room-videos");
const MAX_AGE_MS = 24 * 60 * 60 * 1000; // Auto-delete cached videos after 24h
const DOWNLOAD_TIMEOUT_MS = 90 * 1000; // 90s hard timeout per download

// Ensure storage folder exists
fs.mkdirSync(VIDEO_DIR, { recursive: true });

// Track in-flight downloads to prevent duplicate concurrent work
const activeDownloads = new Map();

// Block localhost / private LAN IPs to prevent SSRF
const isBlockedHost = (hostname) => {
    const h = hostname.toLowerCase();
    if (h === "localhost" || h === "127.0.0.1" || h === "::1" || h === "0.0.0.0") return true;
    if (h.endsWith(".local") || h.endsWith(".internal")) return true;
    if (/^10\./.test(h) || /^192\.168\./.test(h)) return true;
    if (/^172\.(1[6-9]|2\d|3[0-1])\./.test(h)) return true;
    if (/^169\.254\./.test(h)) return true;
    return false;
};

// Normalize and validate incoming URL
const validateUrl = (raw) => {
    if (typeof raw !== "string") return null;
    const trimmed = raw.trim();
    if (!trimmed) return null;
    const withProto = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    try {
        const parsed = new URL(withProto);
        if (!["http:", "https:"].includes(parsed.protocol)) return null;
        if (isBlockedHost(parsed.hostname)) return null;
        return parsed.toString();
    } catch {
        return null;
    }
};

// Clean up old cached videos so VPS disk never fills up
const cleanupOldVideos = () => {
    fs.readdir(VIDEO_DIR, (err, files) => {
        if (err) return;
        const now = Date.now();
        files.forEach((file) => {
            const fullPath = path.join(VIDEO_DIR, file);
            fs.stat(fullPath, (statErr, stats) => {
                if (statErr || !stats.isFile()) return;
                if (now - stats.mtimeMs > MAX_AGE_MS) {
                    fs.unlink(fullPath, () => { });
                }
            });
        });
    });
};

cleanupOldVideos();
setInterval(cleanupOldVideos, 6 * 60 * 60 * 1000).unref();

// Resolve yt-dlp binary name (supports yt-dlp in PATH or /usr/local/bin/yt-dlp)
const findYtDlp = () => {
    if (fs.existsSync("/usr/local/bin/yt-dlp")) return "/usr/local/bin/yt-dlp";
    return "yt-dlp";
};

// GET /api/video/health - check if yt-dlp is installed on the VPS
router.get("/health", (req, res) => {
    execFile(findYtDlp(), ["--version"], { timeout: 5000 }, (err, stdout) => {
        if (err) {
            return res.status(503).json({
                success: false,
                available: false,
                message: "yt-dlp is not installed on the server"
            });
        }
        return res.status(200).json({
            success: true,
            available: true,
            version: String(stdout || "").trim()
        });
    });
});

// POST /api/video/download - download social media video to MP4 and return static URL
router.post("/download", async (req, res) => {
    try {
        const cleanUrl = validateUrl(req.body?.url);
        if (!cleanUrl) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid public http/https video URL"
            });
        }

        const hash = crypto.createHash("sha256").update(cleanUrl).digest("hex").slice(0, 20);
        const finalFile = path.join(VIDEO_DIR, `${hash}.mp4`);
        const publicPath = `/uploads/room-videos/${hash}.mp4`;

        // Serve instantly if already cached
        if (fs.existsSync(finalFile)) {
            try {
                const stats = fs.statSync(finalFile);
                if (stats.size > 0) {
                    return res.status(200).json({
                        success: true,
                        cached: true,
                        videoUrl: publicPath,
                        sizeBytes: stats.size
                    });
                }
            } catch { }
        }

        // Deduplicate concurrent downloads for the same URL
        let downloadPromise = activeDownloads.get(hash);
        if (!downloadPromise) {
            const tempTemplate = path.join(VIDEO_DIR, `${hash}.tmp.%(ext)s`);
            const ytdlpBin = findYtDlp();
            const args = [
                "--no-playlist",
                "--no-warnings",
                "--max-filesize", "80M",
                "--socket-timeout", "15",
                "-f", "bv*[ext=mp4][vcodec^=avc1][height<=720]+ba[ext=m4a]/b[ext=mp4][height<=720]/b[height<=720]/best",
                "--merge-output-format", "mp4",
                "-o", tempTemplate,
                cleanUrl
            ];

            downloadPromise = new Promise((resolve, reject) => {
                execFile(
                    ytdlpBin,
                    args,
                    { timeout: DOWNLOAD_TIMEOUT_MS, maxBuffer: 4 * 1024 * 1024 },
                    (err, stdout, stderr) => {
                        const expectedTmpMp4 = path.join(VIDEO_DIR, `${hash}.tmp.mp4`);
                        if (err) {
                            // Remove any partial temp files
                            fs.readdir(VIDEO_DIR, (rErr, files) => {
                                if (rErr) return;
                                files
                                    .filter((f) => f.startsWith(`${hash}.tmp`))
                                    .forEach((f) => fs.unlink(path.join(VIDEO_DIR, f), () => { }));
                            });
                            if (err.code === "ENOENT") {
                                const e = new Error("yt-dlp is not installed on the server");
                                e.statusCode = 503;
                                return reject(e);
                            }
                            const msg = String(stderr || err.message || "Failed to download video").trim();
                            const e = new Error(msg.slice(0, 300));
                            e.statusCode = 422;
                            return reject(e);
                        }

                        // Find the generated temp file and atomically rename to final .mp4
                        let sourceFile = expectedTmpMp4;
                        if (!fs.existsSync(sourceFile)) {
                            const matches = fs
                                .readdirSync(VIDEO_DIR)
                                .filter((f) => f.startsWith(`${hash}.tmp`) && !f.endsWith(".part"));
                            if (matches.length > 0) {
                                sourceFile = path.join(VIDEO_DIR, matches[0]);
                            }
                        }

                        if (!fs.existsSync(sourceFile)) {
                            const e = new Error("Video downloaded but output file was not found");
                            e.statusCode = 500;
                            return reject(e);
                        }

                        fs.rename(sourceFile, finalFile, (renameErr) => {
                            if (renameErr) return reject(renameErr);
                            try {
                                const stats = fs.statSync(finalFile);
                                resolve({ sizeBytes: stats.size });
                            } catch {
                                resolve({ sizeBytes: 0 });
                            }
                        });
                    }
                );
            });

            activeDownloads.set(hash, downloadPromise);
            downloadPromise.finally(() => activeDownloads.delete(hash));
        }

        const result = await downloadPromise;
        return res.status(200).json({
            success: true,
            cached: false,
            videoUrl: publicPath,
            sizeBytes: result.sizeBytes
        });
    } catch (err) {
        const status = err.statusCode || 500;
        console.error("Video download error:", err.message);
        return res.status(status).json({
            success: false,
            message: err.message || "Could not download video"
        });
    }
});

module.exports = router;
