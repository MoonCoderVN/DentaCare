import mongoose from "mongoose";

const invoiceSchema = new mongoose.Schema(
    {
        appointmentId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Appointment",
            required: true,
        },
        patientId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        serviceId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Service",
        },
        serviceAmount: {
            type: Number,
            required: true,
            min: 0,
        },
        discount: {
            type: Number,
            default: 0,
            min: 0,
        },
        total: {
            type: Number,
            required: true,
            min: 0,
        },
        paymentStatus: {
            type: String,
            enum: ["unpaid", "partial", "paid", "cancelled"],
            default: "unpaid",
        },
        issuedDate: {
            type: Date,
            default: Date.now,
        },
        notes: {
            type: String,
            default: "",
        },
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
        },
    },
    { timestamps: true }
);

invoiceSchema.index({ appointmentId: 1 }, { unique: true });
invoiceSchema.index({ patientId: 1, issuedDate: -1 });

const Invoice = mongoose.model("Invoice", invoiceSchema);
export default Invoice;
