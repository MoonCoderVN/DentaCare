import express from "express";
import rateLimit from "express-rate-limit";
import { register, login, googleLogin, forgotPassword, resetPassword, refresh, logout } from "./auth.controller.js";
import { optionalProtect } from "../../middlewares/authMiddleware.js";

const router = express.Router();

const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 phút
    max: 5, // Tối đa 5 lần thử
    message: { success: false, message: "Quá nhiều lần thử đăng nhập, vui lòng thử lại sau 15 phút" }
});

router.post("/register", register);
router.post("/login", loginLimiter, login);
router.post("/google", loginLimiter, googleLogin);
router.post("/refresh", refresh);
router.post("/logout", optionalProtect, logout);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);

export default router;
