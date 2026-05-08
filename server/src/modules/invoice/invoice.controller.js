import Invoice from "./invoice.model.js";
import Appointment from "../appointment/appointment.model.js";
import apiResponse from "../../utils/apiResponse.js";

const populateInvoice = (query) =>
    query
        .populate("patientId", "fullName email phone")
        .populate("serviceId", "name price")
        .populate({
            path: "appointmentId",
            select: "appointmentDate date startTime timeSlot status doctorId",
            populate: { path: "doctorId", populate: { path: "userId", select: "fullName" } },
        });

const normalizeTotals = ({ serviceAmount, discount }) => {
    const amount = Math.max(0, Number(serviceAmount || 0));
    const discountValue = Math.max(0, Number(discount || 0));
    return {
        serviceAmount: amount,
        discount: discountValue,
        total: Math.max(0, amount - discountValue),
    };
};

export const createInvoice = async (req, res, next) => {
    try {
        const { appointmentId, serviceAmount, discount = 0, paymentStatus = "unpaid", issuedDate, notes = "" } = req.body;
        if (!appointmentId) {
            return res.status(400).json({ success: false, message: "appointmentId la bat buoc" });
        }

        const appointment = await Appointment.findById(appointmentId).populate("serviceId", "price");
        if (!appointment) {
            return res.status(404).json({ success: false, message: "Khong tim thay lich hen" });
        }

        const totals = normalizeTotals({
            serviceAmount: serviceAmount ?? appointment.serviceId?.price ?? 0,
            discount,
        });

        const invoice = await Invoice.findOneAndUpdate(
            { appointmentId },
            {
                $set: {
                    appointmentId,
                    patientId: appointment.patientId,
                    serviceId: appointment.serviceId?._id || appointment.serviceId,
                    ...totals,
                    paymentStatus,
                    issuedDate: issuedDate ? new Date(issuedDate) : new Date(),
                    notes,
                    createdBy: req.user.id,
                },
            },
            { new: true, upsert: true, runValidators: true }
        );

        const populated = await populateInvoice(Invoice.findById(invoice._id));
        return apiResponse(res, 201, "Da tao hoa don", populated);
    } catch (error) {
        next(error);
    }
};

export const listInvoices = async (req, res, next) => {
    try {
        const filter = {};
        if (req.user.role === "patient") filter.patientId = req.user.id;
        if (req.query.patientId && req.user.role === "admin") filter.patientId = req.query.patientId;
        if (req.query.appointmentId) filter.appointmentId = req.query.appointmentId;
        if (req.query.paymentStatus) filter.paymentStatus = req.query.paymentStatus;

        const invoices = await populateInvoice(Invoice.find(filter).sort({ issuedDate: -1, createdAt: -1 }));
        return apiResponse(res, 200, "Invoices retrieved", invoices);
    } catch (error) {
        next(error);
    }
};

export const getInvoice = async (req, res, next) => {
    try {
        const invoice = await populateInvoice(Invoice.findById(req.params.id));
        if (!invoice) return res.status(404).json({ success: false, message: "Khong tim thay hoa don" });
        if (req.user.role === "patient" && String(invoice.patientId?._id) !== String(req.user.id)) {
            return res.status(403).json({ success: false, message: "Ban khong co quyen xem hoa don nay" });
        }
        return apiResponse(res, 200, "Invoice retrieved", invoice);
    } catch (error) {
        next(error);
    }
};

export const updateInvoice = async (req, res, next) => {
    try {
        const existing = await Invoice.findById(req.params.id);
        if (!existing) return res.status(404).json({ success: false, message: "Khong tim thay hoa don" });

        const totals = normalizeTotals({
            serviceAmount: req.body.serviceAmount ?? existing.serviceAmount,
            discount: req.body.discount ?? existing.discount,
        });

        const invoice = await populateInvoice(Invoice.findByIdAndUpdate(
            req.params.id,
            {
                $set: {
                    ...totals,
                    paymentStatus: req.body.paymentStatus ?? existing.paymentStatus,
                    issuedDate: req.body.issuedDate ? new Date(req.body.issuedDate) : existing.issuedDate,
                    notes: req.body.notes ?? existing.notes,
                },
            },
            { new: true, runValidators: true }
        ));

        return apiResponse(res, 200, "Da cap nhat hoa don", invoice);
    } catch (error) {
        next(error);
    }
};
