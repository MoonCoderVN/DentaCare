import mongoose from "mongoose";

const serviceSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, "Please provide a service name"],
    },
    description: String,
    price: {
        type: Number,
        required: [true, "Please provide a price"],
        default: 0,
    },
    duration: {
        type: Number,
        default: 30,
    },
    category: {
        type: String,
        default: "Khác",
    },
    image: {
        type: String,
        default: "",
    },
    isActive: {
        type: Boolean,
        default: true,
    },
    isDeleted: {
        type: Boolean,
        default: false,
    },
}, { timestamps: true });

const Service = mongoose.model("Service", serviceSchema);

export default Service;
