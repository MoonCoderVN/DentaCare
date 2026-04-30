import multer from "multer";
import path from "path";
import { AVATARS_DIR, ensureUploadDirs } from "../config/uploadPaths.js";

// ── Ensure upload directory exists ────────────────────────────────
ensureUploadDirs();

// ── Storage: lưu file vào uploads/avatars/ ────────────────────────
const storage = multer.diskStorage({
    destination: (_req, _file, cb) => {
        cb(null, AVATARS_DIR);
    },
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname).toLowerCase();
        // userId_timestamp.ext  →  tránh trùng tên
        const uniqueName = `avatar_${req.user.id}_${Date.now()}${ext}`;
        cb(null, uniqueName);
    },
});

// ── File filter: chỉ chấp nhận image ─────────────────────────────
const fileFilter = (_req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extOk = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimeOk = allowedTypes.test(file.mimetype.replace("image/", ""));
    if (extOk && mimeOk) {
        cb(null, true);
    } else {
        cb(new Error("Chỉ chấp nhận file ảnh (jpg, png, gif, webp)"), false);
    }
};

const upload = multer({
    storage,
    fileFilter,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
});

export default upload;
