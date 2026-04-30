import Service from "./service.model.js";
import apiResponse from "../../utils/apiResponse.js";

export const getServices = async (req, res, next) => {
    try {
        // Admin xem tất cả, user thường chỉ xem active
        const filter = req.user?.role === "admin" ? {} : { isActive: true };
        const services = await Service.find(filter).sort({ createdAt: -1 });
        return apiResponse(res, 200, "Services list retrieved", services);
    } catch (error) {
        next(error);
    }
};

export const getServiceById = async (req, res, next) => {
    try {
        const service = await Service.findById(req.params.id);
        if (!service) return res.status(404).json({ success: false, message: "Service not found" });
        return apiResponse(res, 200, "Service details retrieved", service);
    } catch (error) {
        next(error);
    }
};

export const createService = async (req, res, next) => {
    try {
        const service = await Service.create(req.body);
        return apiResponse(res, 201, "Service created successfully", service);
    } catch (error) {
        next(error);
    }
};

export const updateService = async (req, res, next) => {
    try {
        const service = await Service.findByIdAndUpdate(req.params.id, req.body, { new: true });
        return apiResponse(res, 200, "Service updated successfully", service);
    } catch (error) {
        next(error);
    }
};

export const deleteService = async (req, res, next) => {
    try {
        await Service.findByIdAndUpdate(req.params.id, { isActive: false });
        return apiResponse(res, 200, "Service deactivated successfully");
    } catch (error) {
        next(error);
    }
};
