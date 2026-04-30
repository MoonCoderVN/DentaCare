import Knowledge from "./knowledge.model.js";
import apiResponse from "../../utils/apiResponse.js";

// GET /knowledge — List all knowledge entries (admin)
export const getKnowledge = async (req, res, next) => {
    try {
        const { category } = req.query;
        const filter = {};
        if (category && category !== "all") filter.category = category;

        const items = await Knowledge.find(filter).sort({ createdAt: -1 });
        return apiResponse(res, 200, "Knowledge retrieved", items);
    } catch (error) {
        next(error);
    }
};

// POST /knowledge — Create new knowledge entry
export const createKnowledge = async (req, res, next) => {
    try {
        const { title, content, category, keywords } = req.body;
        if (!title || !content) {
            return res.status(400).json({
                success: false,
                message: "Tiêu đề và nội dung không được để trống"
            });
        }
        const item = await Knowledge.create({
            title,
            content,
            category: category || "general",
            keywords: Array.isArray(keywords) ? keywords : [],
        });
        return apiResponse(res, 201, "Đã thêm mục kiến thức", item);
    } catch (error) {
        next(error);
    }
};

// PUT /knowledge/:id — Update knowledge entry
export const updateKnowledge = async (req, res, next) => {
    try {
        const item = await Knowledge.findByIdAndUpdate(
            req.params.id,
            { $set: req.body },
            { new: true, runValidators: true }
        );
        if (!item) {
            return res.status(404).json({ success: false, message: "Không tìm thấy mục kiến thức" });
        }
        return apiResponse(res, 200, "Đã cập nhật mục kiến thức", item);
    } catch (error) {
        next(error);
    }
};

// DELETE /knowledge/:id — Delete knowledge entry
export const deleteKnowledge = async (req, res, next) => {
    try {
        const item = await Knowledge.findByIdAndDelete(req.params.id);
        if (!item) {
            return res.status(404).json({ success: false, message: "Không tìm thấy mục kiến thức" });
        }
        return apiResponse(res, 200, "Đã xóa mục kiến thức");
    } catch (error) {
        next(error);
    }
};
