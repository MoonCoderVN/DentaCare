import express from "express";
import { sendMessage, getChatHistory, clearChatHistory, sendPublicMessage } from "./chat.controller.js";
import { protect } from "../../middlewares/authMiddleware.js";

const router = express.Router();

// Route công khai cho ChatbotWidget (không cần đăng nhập)
router.post("/public", sendPublicMessage);

// Routes cần đăng nhập
router.use(protect);
router.post("/", sendMessage);
router.get("/history", getChatHistory);
router.delete("/history", clearChatHistory);

export default router;
