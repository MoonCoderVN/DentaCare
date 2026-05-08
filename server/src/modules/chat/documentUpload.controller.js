import fs from "fs";
import path from "path";
import { createRequire } from "module";
import KnowledgeDocument from "./knowledgeDocument.model.js";
import Knowledge from "./knowledge.model.js";
import apiResponse from "../../utils/apiResponse.js";
import {
    clearMongoKnowledgeVectorsByIds,
    upsertMongoKnowledgeVectors,
} from "../../rag/retriever/mongoRetriever.js";

// Dùng createRequire để tránh lỗi ESM với pdf-parse, mammoth, xlsx
const require = createRequire(import.meta.url);

const normalizeUploadedBy = (uploadedBy) => {
    if (!uploadedBy || typeof uploadedBy !== "object") return null;
    return {
        _id: uploadedBy._id,
        fullName: typeof uploadedBy.fullName === "string" ? uploadedBy.fullName : "",
        email: typeof uploadedBy.email === "string" ? uploadedBy.email : "",
    };
};

const normalizeKnowledgeDocument = (doc) => ({
    _id: doc._id,
    fileName: typeof doc.fileName === "string" ? doc.fileName : "",
    fileUrl: typeof doc.fileUrl === "string" ? doc.fileUrl : "",
    uploadedBy: normalizeUploadedBy(doc.uploadedBy),
    status: typeof doc.status === "string" ? doc.status : "pending",
    chunksCreated: Number.isFinite(doc.chunksCreated) ? doc.chunksCreated : 0,
    errorMessage: typeof doc.errorMessage === "string" ? doc.errorMessage : "",
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
});

// ── Text extractors ──────────────────────────────────────────────────
const parsePdf = async (filePath) => {
    const pdfParse = require("pdf-parse");
    const buffer = fs.readFileSync(filePath);
    const data = await pdfParse(buffer);
    return data.text || "";
};

const parseDocx = async (filePath) => {
    const mammoth = require("mammoth");
    const result = await mammoth.extractRawText({ path: filePath });
    return result.value || "";
};

const parseExcel = (filePath) => {
    const XLSX = require("xlsx");
    const workbook = XLSX.readFile(filePath);
    let text = "";
    workbook.SheetNames.forEach((sheetName) => {
        const sheet = workbook.Sheets[sheetName];
        const csv = XLSX.utils.sheet_to_csv(sheet);
        text += `\n[Sheet: ${sheetName}]\n${csv}`;
    });
    return text;
};

const parseTxt = (filePath) => {
    return fs.readFileSync(filePath, "utf-8");
};

// Chunk text into ~800-char pieces with overlap, preferring natural separators.
const chunkText = (text, chunkSize = 800, overlap = 120) => {
    const cleaned = text.replace(/\r\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
    const chunks = [];
    let start = 0;
    while (start < cleaned.length) {
        let end = Math.min(start + chunkSize, cleaned.length);
        if (end < cleaned.length) {
            const window = cleaned.slice(start, end);
            const separators = ["\n\n", "\n", ". ", "; ", ", ", " "];
            const splitAt = separators
                .map((separator) => window.lastIndexOf(separator))
                .filter((index) => index >= Math.floor(chunkSize * 0.55))
                .sort((a, b) => b - a)[0];
            if (Number.isFinite(splitAt)) end = start + splitAt + 1;
        }
        chunks.push(cleaned.slice(start, end));
        if (end === cleaned.length) break;
        start = Math.max(0, end - overlap);
    }
    return chunks.filter((c) => c.trim().length > 30);
};

// ──────────────────────────────────────────────────────────────────
// POST /knowledge/documents/upload
// ──────────────────────────────────────────────────────────────────
export const uploadDocument = async (req, res, next) => {
    if (!req.file) {
        return res.status(400).json({ success: false, message: "Vui lòng chọn file để upload" });
    }

    const { originalname, path: filePath } = req.file;
    const { category = "general" } = req.body;

    let docRecord;
    try {
        docRecord = await KnowledgeDocument.create({
            fileName: originalname,
            fileUrl: filePath,
            uploadedBy: req.user.id,
            status: "processing",
        });
    } catch (err) {
        return next(err);
    }

    // Trả về ngay, xử lý file bất đồng bộ
    res.status(202).json({
        success: true,
        message: "File đã được nhận. Đang xử lý vào knowledge base...",
        data: { documentId: docRecord._id, fileName: originalname, status: "processing" },
    });

    // Xử lý nền
    processFileAsync(docRecord, filePath, originalname, category);
};

async function processFileAsync(docRecord, filePath, fileName, category, { replaceExisting = false } = {}) {
    const ext = path.extname(fileName).toLowerCase();
    try {
        let rawText = "";

        console.log(`📄 Processing file: "${fileName}" (ext: ${ext})`);

        if (ext === ".pdf") {
            rawText = await parsePdf(filePath);
        } else if (ext === ".docx" || ext === ".doc") {
            rawText = await parseDocx(filePath);
        } else if ([".xlsx", ".xls", ".csv"].includes(ext)) {
            rawText = parseExcel(filePath);
        } else if (ext === ".txt") {
            rawText = parseTxt(filePath);
        } else {
            throw new Error(`Định dạng file không được hỗ trợ: ${ext}`);
        }

        if (!rawText || rawText.trim().length < 30) {
            throw new Error("File rỗng hoặc không trích xuất được nội dung");
        }

        const chunks = chunkText(rawText);
        if (chunks.length === 0) {
            throw new Error("Không tạo được đoạn nội dung nào từ file");
        }

        const source = `file:${fileName}`;
        if (replaceExisting) {
            const oldChunks = await Knowledge.find({ source }).select("_id").lean();
            await clearMongoKnowledgeVectorsByIds(oldChunks.map((chunk) => chunk._id));
            await Knowledge.deleteMany({ source });
        }

        const baseName = path.basename(fileName, ext);
        const knowledgeDocs = chunks.map((chunk, i) => ({
            title: `[${baseName}] Phần ${i + 1}/${chunks.length}`,
            content: chunk,
            category,
            keywords: [baseName],
            source,
            isActive: true,
        }));

        const insertedDocs = await Knowledge.insertMany(knowledgeDocs);
        await upsertMongoKnowledgeVectors(insertedDocs);

        docRecord.status = "completed";
        docRecord.chunksCreated = chunks.length;
        await docRecord.save();

        console.log(`✅ Xong "${fileName}": ${chunks.length} đoạn đã thêm vào Knowledge base`);
    } catch (err) {
        console.error(`❌ Lỗi xử lý "${fileName}":`, err.message);
        docRecord.status = "failed";
        docRecord.errorMessage = err.message;
        await docRecord.save();
    }
}

// ──────────────────────────────────────────────────────────────────
// GET /knowledge/documents
// ──────────────────────────────────────────────────────────────────
export const getDocuments = async (req, res, next) => {
    try {
        const docs = await KnowledgeDocument.find()
            .populate("uploadedBy", "fullName email")
            .sort({ createdAt: -1 })
            .lean();
        return apiResponse(res, 200, "Documents retrieved", docs.map(normalizeKnowledgeDocument));
    } catch (error) {
        next(error);
    }
};

export const reindexDocument = async (req, res, next) => {
    try {
        const doc = await KnowledgeDocument.findById(req.params.id);
        if (!doc) {
            return res.status(404).json({ success: false, message: "Khong tim thay tai lieu" });
        }
        if (!doc.fileUrl || !fs.existsSync(doc.fileUrl)) {
            return res.status(400).json({
                success: false,
                message: "File goc khong con ton tai, khong the re-index. Vui long upload lai tai lieu.",
            });
        }

        const source = `file:${doc.fileName}`;
        const existingChunk = await Knowledge.findOne({ source }).select("category").lean();
        const category = req.body?.category || existingChunk?.category || "general";

        doc.status = "processing";
        doc.errorMessage = "";
        await doc.save();

        res.status(202).json({
            success: true,
            message: "Tai lieu dang duoc re-index",
            data: { documentId: doc._id, fileName: doc.fileName, status: doc.status },
        });

        processFileAsync(doc, doc.fileUrl, doc.fileName, category, { replaceExisting: true });
    } catch (error) {
        next(error);
    }
};

// ──────────────────────────────────────────────────────────────────
// DELETE /knowledge/documents/:id
// ──────────────────────────────────────────────────────────────────
export const deleteDocument = async (req, res, next) => {
    try {
        const doc = await KnowledgeDocument.findById(req.params.id);
        if (!doc) {
            return res.status(404).json({ success: false, message: "Không tìm thấy tài liệu" });
        }

        const source = `file:${doc.fileName}`;
        const chunks = await Knowledge.find({ source }).select("_id").lean();
        await clearMongoKnowledgeVectorsByIds(chunks.map((chunk) => chunk._id));

        const deleted = await Knowledge.deleteMany({ source });
        try { if (doc.fileUrl && fs.existsSync(doc.fileUrl)) fs.unlinkSync(doc.fileUrl); } catch (_) {}
        await KnowledgeDocument.findByIdAndDelete(req.params.id);

        return apiResponse(res, 200, `Đã xóa tài liệu và ${deleted.deletedCount} đoạn kiến thức liên quan`);
    } catch (error) {
        next(error);
    }
};
