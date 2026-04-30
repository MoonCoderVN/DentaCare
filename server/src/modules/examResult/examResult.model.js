import mongoose from "mongoose";

const examResultSchema = new mongoose.Schema({
    appointmentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Appointment",
        required: true,
        unique: true,
    },
    // Lưu trực tiếp để cron job query không cần join qua Appointment
    patientId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
    },
    diagnosis: {
        type: String,
        required: true,
    },
    treatment: String,
    prescription: String,
    note: String,
    nextDate: Date,
    // Đánh dấu đã gửi reminder tái khám — tránh gửi 2 lần
    reminderSent: {
        type: Boolean,
        default: false,
    },
}, { timestamps: true });

// Index để cron job tìm nhanh
examResultSchema.index({ nextDate: 1, reminderSent: 1 });

const ExamResult = mongoose.model("ExamResult", examResultSchema);

export default ExamResult;