import mongoose from "mongoose";

const knowledgeSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, "Tieu de khong duoc de trong"],
    },
    content: {
        type: String,
        required: [true, "Noi dung khong duoc de trong"],
    },
    category: {
        type: String,
        enum: ["general", "services", "procedures", "aftercare", "faq", "pricing"],
        default: "general",
    },
    keywords: {
        type: [String],
        default: [],
    },
    isActive: {
        type: Boolean,
        default: true,
    },
    source: {
        type: String,
        default: "manual",
    },
    embedding: {
        type: [Number],
        default: undefined,
        select: false,
    },
    embeddingProvider: {
        type: String,
        default: "",
    },
    embeddingModel: {
        type: String,
        default: "",
    },
    embeddedAt: Date,
}, { timestamps: true });

knowledgeSchema.index({ title: "text", content: "text", keywords: "text" });

const Knowledge = mongoose.model("Knowledge", knowledgeSchema);

export default Knowledge;
