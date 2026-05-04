import ChatSession from "./chatSession.model.js";
import Appointment from "../appointment/appointment.model.js";
import { runRagChain } from "../../rag/chain/ragChain.js";
import apiResponse from "../../utils/apiResponse.js";

export const sendMessage = async (req, res, next) => {
    try {
        const { message } = req.body;
        const userId = req.user.id;

        // Find or create session
        let session = await ChatSession.findOne({ userId, isActive: true });
        if (!session) {
            session = await ChatSession.create({ userId });
        }

        // Fetch user's upcoming appointments for context
        const appointments = await Appointment.find({
            patientId: userId,
            status: { $in: ["pending", "confirmed", "rescheduled"] }
        })
        .populate("serviceId", "name")
        .populate({ path: "doctorId", populate: { path: "userId", select: "fullName" } });

        let userContext = "";
        if (appointments.length > 0) {
            userContext = "Danh sách lịch hẹn sắp tới của người dùng (nếu họ hỏi về lịch của mình):\n";
            appointments.forEach(appt => {
                const docName = appt.doctorId?.userId?.fullName || "Bác sĩ";
                const svcName = appt.serviceId?.name || "Dịch vụ";
                const dateStr = new Date(appt.appointmentDate || appt.date).toLocaleDateString("vi-VN");
                const timeStr = appt.startTime || appt.timeSlot || "";
                
                const statusMap = {
                    "pending": "Chờ xác nhận",
                    "confirmed": "Đã xác nhận",
                    "rescheduled": "Đã đổi lịch"
                };
                const statusStr = statusMap[appt.status] || appt.status;
                
                userContext += `- Ngày ${dateStr} lúc ${timeStr}: Khám ${svcName} với BS ${docName}. Trạng thái: ${statusStr}.\n`;
            });
        }

        // Run AI Chain
        const ragResult = await runRagChain(message, session.messages, userContext);
        const aiResponseText = typeof ragResult === "string" ? ragResult : ragResult.answer;
        const sources = Array.isArray(ragResult?.sources) ? ragResult.sources : [];

        // Update session
        session.messages.push({ role: "user", content: message });
        session.messages.push({ role: "assistant", content: aiResponseText });
        await session.save();

        return apiResponse(res, 200, "AI response generated", { 
            answer: aiResponseText,
            sources,
            sessionId: session._id 
        });
    } catch (error) {
        next(error);
    }
};

// ── Route công khai cho ChatbotWidget (không cần đăng nhập) ─────────
// Rate limit đơn giản bằng Map in-memory (đủ dùng cho demo)
const publicRateMap = new Map();
export const sendPublicMessage = async (req, res, next) => {
    try {
        const { message } = req.body;
        if (!message || message.trim().length === 0) {
            return res.status(400).json({ success: false, message: "Tin nhắn không được để trống" });
        }

        // Rate limit: mỗi IP tối đa 20 request/phút
        const ip = req.ip || req.connection.remoteAddress || "unknown";
        const now = Date.now();
        const windowMs = 60_000;
        const maxReq = 20;
        const entry = publicRateMap.get(ip) || { count: 0, reset: now + windowMs };
        if (now > entry.reset) { entry.count = 0; entry.reset = now + windowMs; }
        entry.count++;
        publicRateMap.set(ip, entry);
        if (entry.count > maxReq) {
            return res.status(429).json({ success: false, message: "Quá nhiều yêu cầu, vui lòng thử lại sau." });
        }

        // Gọi RAG chain không có lịch sử (widget là anonymous)
        const ragResult = await runRagChain(message, []);
        const answer = typeof ragResult === "string" ? ragResult : ragResult.answer;
        const sources = Array.isArray(ragResult?.sources) ? ragResult.sources : [];
        return apiResponse(res, 200, "AI response generated", { answer, sources });
    } catch (error) {
        next(error);
    }
};

export const getChatHistory = async (req, res, next) => {
    try {
        const session = await ChatSession.findOne({ userId: req.user.id, isActive: true });
        return apiResponse(res, 200, "Chat history retrieved", session ? session.messages : []);
    } catch (error) {
        next(error);
    }
};

export const clearChatHistory = async (req, res, next) => {
    try {
        await ChatSession.updateMany({ userId: req.user.id }, { isActive: false });
        return apiResponse(res, 200, "Chat history cleared");
    } catch (error) {
        next(error);
    }
};
