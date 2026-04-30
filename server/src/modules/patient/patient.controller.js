import Patient from "./patient.model.js";
import Appointment from "../appointment/appointment.model.js";
import ExamResult from "../examResult/examResult.model.js";
import apiResponse from "../../utils/apiResponse.js";

export const getPatientProfile = async (req, res, next) => {
    try {
        const patient = await Patient.findOne({ userId: req.user.id }).populate("userId", "fullName email phone avatar");
        if (!patient) return res.status(404).json({ success: false, message: "Patient profile not found" });
        return apiResponse(res, 200, "Patient profile retrieved", patient);
    } catch (error) {
        next(error);
    }
};

export const updatePatientProfile = async (req, res, next) => {
    try {
        const patient = await Patient.findOneAndUpdate(
            { userId: req.user.id },
            { $set: req.body },
            { new: true, runValidators: true }
        );
        return apiResponse(res, 200, "Patient profile updated", patient);
    } catch (error) {
        next(error);
    }
};

export const getAppointmentHistory = async (req, res, next) => {
    try {
        const appointments = await Appointment.find({ patientId: req.user.id })
            .populate({ path: "doctorId", populate: { path: "userId", select: "fullName email phone avatar" } })
            .populate("serviceId", "name price duration")
            .sort({ appointmentDate: -1, date: -1 });
        return apiResponse(res, 200, "Appointment history retrieved", appointments);
    } catch (error) {
        next(error);
    }
};

// ──────────────────────────────────────────────────────────────────
// GET /patients/me/exam-results — Lịch sử kết quả khám của patient
// ──────────────────────────────────────────────────────────────────
export const getMyExamResults = async (req, res, next) => {
    try {
        // Bước 1: Lấy tất cả appointments của patient
        const appointments = await Appointment.find({ patientId: req.user.id }).select("_id");
        const appointmentIds = appointments.map(a => a._id);

        if (appointmentIds.length === 0) {
            return apiResponse(res, 200, "Lấy lịch sử khám thành công", []);
        }

        // Bước 2: Lấy exam results theo appointmentIds
        const examResults = await ExamResult.find({
            appointmentId: { $in: appointmentIds }
        }).populate({
            path: "appointmentId",
            select: "appointmentDate date startTime timeSlot doctorId",
            populate: {
                path: "doctorId",
                select: "userId",
                populate: {
                    path: "userId",
                    select: "fullName"
                }
            }
        }).sort({ createdAt: -1 });

        // Bước 3: Map ra format thân thiện
        const results = examResults.map(r => {
            const appt = r.appointmentId;
            const apptDate = appt?.appointmentDate || appt?.date;
            return {
                _id: r._id,
                diagnosis: r.diagnosis,
                treatment: r.treatment,
                prescription: r.prescription,
                note: r.note || r.notes,
                nextDate: r.nextDate || null,
                date: apptDate
                    ? new Date(apptDate).toLocaleDateString("vi-VN")
                    : "—",
                doctorName: appt?.doctorId?.userId?.fullName || "Bác sĩ",
            };
        });

        return apiResponse(res, 200, "Lấy lịch sử khám thành công", results);
    } catch (error) {
        next(error);
    }
};