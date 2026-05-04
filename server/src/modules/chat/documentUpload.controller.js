import fs from "fs";
import path from "path";
import { createRequire } from "module";
import KnowledgeDocument from "./knowledgeDocument.model.js";
import Knowledge from "./knowledge.model.js";
import apiResponse from "../../utils/apiResponse.js";
import {
    deleteKnowledgeVectorsByIds,
    getKnowledgeVectorId,
    upsertKnowledgeVectors,
} from "../../rag/retriever/chromaKnowledgeStore.js";

// Dùng createRequire để tránh lỗi ESM với pdf-parse, mammoth, xlsx
const require = createRequire(import.meta.url);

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

// ── Chunk text into ~800-char pieces with 100-char overlap ──────────
const chunkText = (text, chunkSize = 800, overlap = 100) => {
    const cleaned = text.replace(/\r\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
    const chunks = [];
    let start = 0;
    while (start < cleaned.length) {
        const end = Math.min(start + chunkSize, cleaned.length);
        chunks.push(cleaned.slice(start, end));
        if (end === cleaned.length) break;
        start += chunkSize - overlap;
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

async function processFileAsync(docRecord, filePath, fileName, category) {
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

        const baseName = path.basename(fileName, ext);
        const knowledgeDocs = chunks.map((chunk, i) => ({
            title: `[${baseName}] Phần ${i + 1}/${chunks.length}`,
            content: chunk,
            category,
            keywords: [baseName],
            source: `file:${fileName}`,
            isActive: true,
        }));

        const insertedDocs = await Knowledge.insertMany(knowledgeDocs);
        await upsertKnowledgeVectors(insertedDocs);

        docRecord.status = "completed";
        docRecord.chunksCreated = chunks.length;
        await docRecord.save();

        console.log(`✅ Xong "${fileName}": ${chunks.length} đoạn đã thêm vào Knowledge base`);
    } catch (err) {
        console.error(`❌ Lỗi xử lý "${fileName}":`, err.message);
        docRecord.status = "failed";
        docRecord.errorMessage = err.message;
        await docRecord.save();
    } finally {
        // Xóa file tạm
        try { if (fs.existsSync(filePath)) fs.unlinkSync(filePath); } catch (_) {}
    }
}

// ──────────────────────────────────────────────────────────────────
// GET /knowledge/documents
// ──────────────────────────────────────────────────────────────────
export const getDocuments = async (req, res, next) => {
    try {
        const docs = await KnowledgeDocument.find()
            .populate("uploadedBy", "fullName email")
            .sort({ createdAt: -1 });
        return apiResponse(res, 200, "Documents retrieved", docs);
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
        await deleteKnowledgeVectorsByIds(chunks.map((chunk) => getKnowledgeVectorId(chunk._id)));

        const deleted = await Knowledge.deleteMany({ source });
        await KnowledgeDocument.findByIdAndDelete(req.params.id);

        return apiResponse(res, 200, `Đã xóa tài liệu và ${deleted.deletedCount} đoạn kiến thức liên quan`);
    } catch (error) {
        next(error);
    }
};
