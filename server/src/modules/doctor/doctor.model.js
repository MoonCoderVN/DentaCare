import mongoose from "mongoose";

const scheduleEntrySchema = new mongoose.Schema({
    dayOfWeek: {
        type: Number,
        min: 0, // 0=Sunday
        max: 6, // 6=Saturday
        required: true,
    },
    startTime: { type: String, default: "08:00" }, // "HH:MM"
    endTime: { type: String, default: "17:00" },
    isWorking: { type: Boolean, default: true },
}, { _id: false });

const doctorSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    specialization: {
        type: String,
        required: [true, "Please provide a specialization"],
    },
    licenseNumber: {
        type: String,
        required: [true, "Please provide a license number"],
        unique: true,
    },
    bio: String,
    rating: {
        type: Number,
        default: 5.0,
    },
    experience: Number, // in years
    // Weekly schedule - Only used if not using the separate Schedule collection
    schedule: {
        type: [scheduleEntrySchema],
        default: [], // No default working hours
    },
    services: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "Service",
    }],
}, { timestamps: true });

const Doctor = mongoose.model("Doctor", doctorSchema);

export default Doctor;
