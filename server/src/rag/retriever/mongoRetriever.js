import Knowledge from "../../modules/chat/knowledge.model.js";

/**
 * Tìm kiếm knowledge entries từ MongoDB dựa trên query text.
 * Dùng $text search (nếu có index) hoặc $regex fallback.
 * Trả về tối đa `topK` entries liên quan nhất.
 */
export const getMongoRetriever = (topK = 5) => {
    return {
        invoke: async (query) => {
            if (!query || query.trim().length === 0) return [];

            // Chuẩn hoá từ khoá: tách thành các từ đơn
            const words = query
                .toLowerCase()
                .replace(/[?!.,]/g, "")
                .split(/\s+/)
                .filter((w) => w.length > 1);

            if (words.length === 0) return [];

            // Build regex để match bất kỳ từ nào trong query
            const regexPattern = words.join("|");
            const regex = new RegExp(regexPattern, "i");

            // Tìm trong title, content và keywords
            const results = await Knowledge.find({
                isActive: true,
                $or: [
                    { title:    { $regex: regex } },
                    { content:  { $regex: regex } },
                    { keywords: { $in: words.map((w) => new RegExp(w, "i")) } },
                ],
            })
                .select("title content category keywords source")
                .limit(topK * 2)      // lấy nhiều hơn rồi score
                .lean();

            if (results.length === 0) {
                // Fallback: lấy tất cả knowledge đang active (nếu DB có ít data)
                const all = await Knowledge.find({ isActive: true })
                    .select("title content category keywords")
                    .limit(topK)
                    .lean();
                return all.map((doc) => ({
                    pageContent: `[${doc.title}]\n${doc.content}`,
                    metadata: { category: doc.category },
                }));
            }

            // Score: đếm số từ query xuất hiện trong content+title
            const scored = results.map((doc) => {
                const text = `${doc.title} ${doc.content} ${doc.keywords?.join(" ")}`.toLowerCase();
                const score = words.reduce((acc, w) => {
                    const matches = (text.match(new RegExp(w, "gi")) || []).length;
                    return acc + matches;
                }, 0);
                return { doc, score };
            });

            // Sắp xếp theo score giảm dần, lấy topK
            scored.sort((a, b) => b.score - a.score);
            const topDocs = scored.slice(0, topK).map(({ doc }) => doc);

            return topDocs.map((doc) => ({
                pageContent: `[${doc.title}]\n${doc.content}`,
                metadata: { category: doc.category, source: doc.source },
            }));
        },
    };
};
