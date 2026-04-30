import mongoose from "mongoose";

const patientSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    dateOfBirth: Date,
    gender: {
        type: String,
        enum: ["male", "female", "other"],
    },
    address: String,
    medicalHistory: [String],
    allergies: [String],
}, { timestamps: true });

const Patient = mongoose.model("Patient", patientSchema);

export default Patient;
