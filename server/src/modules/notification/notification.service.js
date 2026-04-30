import Notification from "./notification.model.js";

// ──────────────────────────────────────────────────────────────────
// Helper: Tạo notification trong DB
// Không throw — notification failure không nên block main flow
// ──────────────────────────────────────────────────────────────────
export const createNotification = async (userId, type, title, message) => {
    try {
        await Notification.create({ userId, type, title, message });
    } catch (error) {
        console.error("Failed to create notification:", error.message);
    }
};
