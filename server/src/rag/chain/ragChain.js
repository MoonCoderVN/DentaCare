/**
 * ragChain.js
 * Fallback chain: Gemini (nhiều key + model) → OpenAI (gpt-3.5-turbo)
 *
 * Env cần có (ít nhất 1 trong 2 nhóm):
 *   GEMINI_API_KEY, GEMINI_API_KEY_2, ...  (Google AI Studio — free)
 *   OPENAI_API_KEY                          (OpenAI — fallback)
 */

import { GoogleGenerativeAI } from "@google/generative-ai";
import { getMongoRetriever } from "../retriever/mongoRetriever.js";
import { getChromaRetriever } from "../retriever/chromaRetriever.js";

const SYSTEM_PROMPT = `Bạn là trợ lý ảo chuyên nghiệp của nha khoa DentaCare.
Nhiệm vụ của bạn là hỗ trợ bệnh nhân với các chức năng chính:
1. Trả lời câu hỏi thường gặp về phòng khám.
2. Tra cứu thông tin dịch vụ nha khoa, giá cả.
3. Tra cứu giờ làm việc, địa chỉ, liên hệ.
4. Tra cứu thông tin bác sĩ, chuyên khoa.
5. Hướng dẫn quy trình đặt lịch khám.
6. Gợi ý dịch vụ phù hợp dựa trên tình trạng và nhu cầu của người dùng.

HƯỚNG DẪN TRẢ LỜI:
- Xã giao & Giao tiếp cơ bản: Hãy phản hồi tự nhiên, thân thiện và lịch sự với các câu chào hỏi, cảm ơn, hoặc khen ngợi. Không cần tìm kiếm knowledge base cho những câu này.
- LUÔN ưu tiên sử dụng "Thông tin tham khảo từ knowledge base" bên dưới để trả lời cho các câu hỏi về phòng khám.
- Gợi ý dịch vụ: Nếu người dùng kể triệu chứng (đau răng, ố vàng), hãy gợi ý dịch vụ tương ứng theo data hiện có.
- Chuyển tiếp: Nếu người dùng muốn đặt lịch hoặc câu hỏi vượt quá phạm vi, khuyên họ dùng Form đặt lịch hoặc gọi Hotline 028-1234-5678.
- KHÔNG bịa đặt thông tin cụ thể (giá cả, địa chỉ, số điện thoại) nếu không có trong tham khảo.
- Trả lời bằng tiếng Việt, thân thiện, ngắn gọn và chuyên nghiệp.`;

// ── Gemini: models theo thứ tự ưu tiên ────────────────────────────
const GEMINI_MODELS = [
    "gemini-2.5-flash",
    "gemini-2.5-flash-lite",
    "gemini-2.0-flash",
    "gemini-2.0-flash-lite",
    "gemini-2.0-flash-001",
    "gemini-2.0-flash-lite-001",
];

// ── Đọc tất cả Gemini API keys từ .env ────────────────────────────
const getGeminiKeys = () =>
    [
        process.env.GEMINI_API_KEY,
        process.env.GEMINI_API_KEY_2,
        process.env.GEMINI_API_KEY_3,
        process.env.GEMINI_API_KEY_4,
        process.env.GEMINI_API_KEY_5,
    ].filter(Boolean);

const uniqueDocTexts = (docs = []) => {
    const seen = new Set();
    return docs
        .map((doc) => String(doc?.pageContent || "").trim())
        .filter((text) => {
            if (!text) return false;
            const key = text.slice(0, 240).toLowerCase();
            if (seen.has(key)) return false;
            seen.add(key);
            return true;
        });
};

// ── Lấy context từ ChromaDB, fallback/kết hợp MongoDB Knowledge ─────
const normalizeSource = (metadata = {}) => ({
    title: metadata.title || metadata.source || "Nguồn tham khảo",
    source: metadata.source || "manual",
    category: metadata.category || "general",
    knowledgeId: metadata.knowledgeId || "",
});

const normalizeContexts = (docs = [], limit = 8) => {
    const seen = new Set();
    const contexts = [];

    docs.forEach((doc) => {
        const content = String(doc?.pageContent || "").trim();
        if (!content) return;
        const key = content.slice(0, 240).toLowerCase();
        if (seen.has(key)) return;
        seen.add(key);
        contexts.push({
            content,
            metadata: normalizeSource(doc?.metadata || {}),
        });
    });

    return contexts.slice(0, limit);
};

const uniqueSources = (contexts = [], limit = 3) => {
    const seen = new Set();
    const sources = [];

    contexts.forEach((context) => {
        const source = normalizeSource(context.metadata || {});
        const key = source.knowledgeId || `${source.source}:${source.title}`;
        if (seen.has(key)) return;
        seen.add(key);
        sources.push(source);
    });

    return sources.slice(0, limit);
};

export const retrieveRagContext = async (query) => {
    const docs = [];

    try {
        if (process.env.OPENAI_API_KEY) {
            const chromaRetriever = await getChromaRetriever();
            const chromaDocs = await chromaRetriever.invoke(query);
            docs.push(...(Array.isArray(chromaDocs) ? chromaDocs : []));
        }
    } catch (err) {
        console.warn("[RAG] ChromaDB retriever warning:", err.message);
    }

    try {
        const retriever = getMongoRetriever(5);
        const mongoDocs = await retriever.invoke(query);
        docs.push(...(Array.isArray(mongoDocs) ? mongoDocs : []));
    } catch (err) {
        console.warn("[RAG] MongoDB retriever warning:", err.message);
    }

    const contexts = normalizeContexts(docs, 8);
    return {
        context: contexts.map((item) => item.content).join("\n\n---\n\n"),
        sources: uniqueSources(contexts, 3),
        contexts,
    };
};

// ── Build prompt chung ─────────────────────────────────────────────
const buildPrompt = (query, history = [], context = "", userContext = "") => {
    const historyText = history
        .slice(-6)
        .map((m) => `${m.role === "user" ? "Bệnh nhân" : "Trợ lý"}: ${m.content}`)
        .join("\n");

    const contextSection = context
        ? `Thông tin tham khảo từ knowledge base:\n${context}\n`
        : "Không có thông tin tham khảo cụ thể trong knowledge base.\n";

    return `${SYSTEM_PROMPT}

${userContext ? `Thông tin cá nhân bệnh nhân:\n${userContext}\n` : ""}${historyText ? `Lịch sử hội thoại:\n${historyText}\n` : ""}${contextSection}
Câu hỏi của bệnh nhân: ${query}`;
};

// ── Gọi Gemini với fallback key × model ───────────────────────────
const callGemini = async (prompt) => {
    const keys = getGeminiKeys();
    if (keys.length === 0) throw new Error("NO_GEMINI_KEYS");

    for (const key of keys) {
        for (const modelName of GEMINI_MODELS) {
            try {
                console.log(`[RAG:Gemini] key=...${key.slice(-6)} model=${modelName}`);
                const genAI = new GoogleGenerativeAI(key);
                const model = genAI.getGenerativeModel({ model: modelName });
                const result = await model.generateContent(prompt);
                return result.response.text();
            } catch (err) {
                const isQuota =
                    err.status === 429 ||
                    err.message?.includes("429") ||
                    err.message?.includes("quota") ||
                    err.message?.includes("RESOURCE_EXHAUSTED") ||
                    err.message?.includes("Too Many Requests");

                const isOverload =
                    err.status === 503 ||
                    err.message?.includes("overloaded") ||
                    err.message?.includes("UNAVAILABLE");

                const isModelUnavailable =
                    err.status === 404 ||
                    err.message?.includes("is not found") ||
                    err.message?.includes("not supported");

                if (isQuota) {
                    console.warn(`[RAG:Gemini] Quota key=...${key.slice(-6)} model=${modelName} → next`);
                    continue;
                }

                if (isModelUnavailable) {
                    console.warn(`[RAG:Gemini] Model khong kha dung key=...${key.slice(-6)} model=${modelName} -> next`);
                    continue;
                }

                if (isOverload) {
                    console.warn(`[RAG:Gemini] 503 ${modelName}, retry in 2s...`);
                    await new Promise((r) => setTimeout(r, 2000));
                    try {
                        const g2 = new GoogleGenerativeAI(key);
                        const m2 = g2.getGenerativeModel({ model: modelName });
                        return (await m2.generateContent(prompt)).response.text();
                    } catch (_) {
                        continue;
                    }
                }

                // Lỗi API key sai / safety → không thử tiếp model khác của key này
                console.warn(`[RAG:Gemini] Lỗi khác key=...${key.slice(-6)} model=${modelName}: ${err.message}`);
                break;
            }
        }
    }

    throw new Error("GEMINI_ALL_FAILED");
};

// ── Gọi OpenAI gpt-3.5-turbo làm fallback ─────────────────────────
const callOpenAI = async (prompt) => {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) throw new Error("NO_OPENAI_KEY");

    console.log("[RAG:OpenAI] Fallback → gpt-3.5-turbo");

    const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
            model: "gpt-3.5-turbo",
            messages: [{ role: "user", content: prompt }],
            max_tokens: 1000,
            temperature: 0.7,
        }),
    });

    if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw Object.assign(new Error(err.error?.message || "OpenAI error"), { status: res.status });
    }

    const data = await res.json();
    return data.choices?.[0]?.message?.content || "";
};

// ── Main RAG chain ─────────────────────────────────────────────────
export const runRagChain = async (query, history = [], userContext = "") => {
    const hasGemini = getGeminiKeys().length > 0;
    const hasOpenAI = !!process.env.OPENAI_API_KEY;

    if (!hasGemini && !hasOpenAI) {
        return "⚠️ Chatbot chưa được cấu hình. Admin vui lòng thêm GEMINI_API_KEY hoặc OPENAI_API_KEY vào file .env";
    }

    try {
        const { context, sources } = await retrieveRagContext(query);
        const prompt = buildPrompt(query, history, context, userContext);

        // Thử Gemini trước
        if (hasGemini) {
            try {
                return { answer: await callGemini(prompt), sources };
            } catch (err) {
                if (err.message === "NO_GEMINI_KEYS" || err.message === "GEMINI_ALL_FAILED") {
                    console.warn("[RAG] Gemini hết quota → thử OpenAI...");
                } else {
                    throw err;
                }
            }
        }

        // Fallback sang OpenAI
        if (hasOpenAI) {
            return { answer: await callOpenAI(prompt), sources };
        }

        return "Xin lỗi, hệ thống AI đang bận. Vui lòng thử lại sau hoặc gọi hotline 028-1234-5678.";

    } catch (error) {
        const msg = error.message || "";
        const status = error.status;

        console.error("[RAG] Final error:", status, msg.slice(0, 120));

        if (msg.includes("API_KEY") || msg.includes("API key") || status === 400) {
            return "⚠️ API key không hợp lệ. Vui lòng kiểm tra lại GEMINI_API_KEY / OPENAI_API_KEY trong file .env";
        }
        if (status === 429 || msg.includes("quota") || msg.includes("RESOURCE_EXHAUSTED")) {
            return "Xin lỗi, hệ thống AI đang bận do lượng truy cập cao. Vui lòng thử lại sau vài phút hoặc gọi hotline 028-1234-5678.";
        }
        if (msg.includes("SAFETY")) {
            return "Xin lỗi, tôi không thể trả lời câu hỏi này. Vui lòng liên hệ trực tiếp với phòng khám.";
        }

        return "Xin lỗi, tôi đang gặp sự cố kỹ thuật. Bạn có thể liên hệ trực tiếp với phòng khám để được tư vấn nhé!";
    }
};
