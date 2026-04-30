import mongoose from "mongoose";

const knowledgeDocumentSchema = new mongoose.Schema({
    fileName: {
        type: String,
        required: true,
    },
    fileUrl: {
        type: String,
        required: true,
    },
    status: {
        type: String,
        enum: ["pending", "processing", "completed", "failed"],
        default: "pending",
    },
    chunksCreated: {
        type: Number,
        default: 0,
    },
    errorMessage: {
        type: String,
        default: "",
    },
    uploadedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
}, { timestamps: true });

const KnowledgeDocument = mongoose.model("KnowledgeDocument", knowledgeDocumentSchema);

export default KnowledgeDocument;
