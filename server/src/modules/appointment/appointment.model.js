import mongoose from "mongoose";

const appointmentSchema = new mongoose.Schema({
    patientId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    doctorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Doctor",
        required: true,
    },
    serviceId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Service",
        required: true,
    },
    // Primary date/time fields (new format)
    appointmentDate: {
        type: Date,
    },
    startTime: {
        type: String, // "HH:MM"
    },
    endTime: {
        type: String, // "HH:MM"
    },
    // Legacy fields (keep for backward compat)
    date: {
        type: Date,
    },
    timeSlot: {
        type: String,
    },
    status: {
        type: String,
        // rescheduled = patient đổi lịch, chờ doctor/admin xác nhận lại
        // in_progress  = bệnh nhân đã check-in, đang được khám
        enum: ["pending", "confirmed", "rescheduled", "in_progress", "completed", "cancelled"],
        default: "pending",
    },
    notes: String,
    note: String, // alias used in some frontend forms
    diagnosis: String,
    cancelReason: String,
    cancelledBy: {
        type: String,
        enum: ["patient", "doctor", "admin"],
    },
    cancelledAt: Date,
    // Check-in: bệnh nhân đến quầy lễ tân xác nhận hiện diện
    checkedInAt: Date,

    // Đã gửi email nhắc trước 1 tiếng chưa
    hourReminderSent: {
        type: Boolean,
        default: false,
    },
}, { timestamps: true });

// Virtual to unify date fields
appointmentSchema.virtual("effectiveDate").get(function () {
    return this.appointmentDate || this.date;
});

appointmentSchema.virtual("effectiveTime").get(function () {
    return this.startTime || this.timeSlot;
});

const Appointment = mongoose.model("Appointment", appointmentSchema);

export default Appointment;