import mongoose from "mongoose";

// Model riêng cho knowledge base entries (CRUD), khác với KnowledgeDocument (file upload RAG)
const knowledgeSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, "Tiêu đề không được để trống"],
    },
    content: {
        type: String,
        required: [true, "Nội dung không được để trống"],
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
        default: "manual",  // "manual" | "file:<filename>"
    },
}, { timestamps: true });

const Knowledge = mongoose.model("Knowledge", knowledgeSchema);

export default Knowledge;
