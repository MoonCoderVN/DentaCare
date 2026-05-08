import Schedule from "./schedule.model.js";
import Doctor from "../doctor/doctor.model.js";
import Appointment from "../appointment/appointment.model.js";
import Service from "../service/service.model.js";
import apiResponse from "../../utils/apiResponse.js";
import { emitPublic, emitToRole, emitToUser } from "../../realtime/socket.js";

const emitScheduleChanged = (action, scheduleOrPayload = {}) => {
    const doctorUserId = scheduleOrPayload.doctorId;
    const payload = {
        action,
        scheduleId: scheduleOrPayload._id?.toString(),
        doctorUserId: doctorUserId?.toString(),
        weekStart: scheduleOrPayload.weekStart,
        dayOfWeek: scheduleOrPayload.dayOfWeek,
    };
    emitToRole("admin", "schedule:changed", payload);
    emitToRole("doctor", "schedule:changed", payload);
    emitToUser(doctorUserId, "schedule:changed", payload);
    emitPublic("slots:changed", payload);
};

const toMinutes = (time) => {
    const [hours, minutes] = String(time || "").split(":").map(Number);
    if (!Number.isInteger(hours) || !Number.isInteger(minutes)) return null;
    return hours * 60 + minutes;
};

const toTimeString = (minutes) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}`;
};

const getMonday = (date) => {
    const d = new Date(date.getTime());
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    const monday = new Date(d.setDate(diff));
    const y = monday.getFullYear();
    const m = String(monday.getMonth() + 1).padStart(2, "0");
    const dd = String(monday.getDate()).padStart(2, "0");
    return `${y}-${m}-${dd}`;
};

const getDoctorProfileForAvailability = async (doctorId) => {
    let doctor = await Doctor.findById(doctorId).populate("userId", "fullName email");
    if (!doctor) {
        doctor = await Doctor.findOne({ userId: doctorId }).populate("userId", "fullName email");
    }
    return doctor;
};

export const computeDoctorAvailability = async ({ doctorId, date, serviceId, durationMinutes = 30 }) => {
    const targetDate = new Date(date);
    if (!doctorId || Number.isNaN(targetDate.getTime())) {
        return { valid: false, message: "Thiếu doctorId hoặc ngày không hợp lệ" };
    }

    const doctor = await getDoctorProfileForAvailability(doctorId);
    if (!doctor) return { valid: false, message: "Không tìm thấy bác sĩ" };

    let duration = durationMinutes;
    if (serviceId) {
        const service = await Service.findById(serviceId).select("duration");
        duration = service?.duration || duration;
    }

    const dayOfWeek = targetDate.getDay();
    const weekStart = getMonday(targetDate);
    const doctorUserId = doctor.userId?._id || doctor.userId;
    let schedules = await Schedule.find({ doctorId: doctorUserId, dayOfWeek, weekStart }).lean();
    if (schedules.length === 0) {
        schedules = await Schedule.find({ doctorId: doctorUserId, dayOfWeek, weekStart: null }).lean();
    }
    if (schedules.length === 0) {
        return {
            valid: true,
            doctorId: doctor._id,
            doctorName: doctor.userId?.fullName || "Bác sĩ",
            date,
            duration,
            availableSlots: [],
            message: "Bác sĩ không có lịch làm việc trong ngày này",
        };
    }

    const dayStart = new Date(targetDate);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(targetDate);
    dayEnd.setHours(23, 59, 59, 999);
    const appointments = await Appointment.find({
        doctorId: doctor._id,
        $or: [
            { appointmentDate: { $gte: dayStart, $lte: dayEnd } },
            { date: { $gte: dayStart, $lte: dayEnd } },
        ],
        status: { $nin: ["cancelled"] },
    }).select("startTime endTime timeSlot").lean();

    const occupied = appointments.map((appointment) => {
        const start = toMinutes(appointment.startTime || appointment.timeSlot);
        const end = toMinutes(appointment.endTime) ?? (start === null ? null : start + duration);
        return { start, end };
    }).filter((slot) => slot.start !== null && slot.end !== null);

    const availableSlots = [];
    for (const schedule of schedules) {
        const workStart = toMinutes(schedule.startTime);
        const workEnd = toMinutes(schedule.endTime);
        if (workStart === null || workEnd === null || workEnd <= workStart) continue;

        for (let cursor = workStart; cursor + duration <= workEnd; cursor += duration) {
            const slotEnd = cursor + duration;
            const hasConflict = occupied.some((slot) => cursor < slot.end && slotEnd > slot.start);
            if (!hasConflict) {
                availableSlots.push({
                    startTime: toTimeString(cursor),
                    endTime: toTimeString(slotEnd),
                });
            }
        }
    }

    return {
        valid: true,
        doctorId: doctor._id,
        doctorUserId,
        doctorName: doctor.userId?.fullName || "Bác sĩ",
        date,
        duration,
        availableSlots,
        message: availableSlots.length > 0 ? "Có lịch trống" : "Không còn lịch trống trong ngày này",
    };
};

// Helper: rebuild Doctor.schedule từ Schedule collection
const syncDoctorSchedule = async (userId) => {
    try {
        const doctorProfile = await Doctor.findOne({ userId });
        if (!doctorProfile) return;

        // Sync only the DEFAULT recurring schedule (weekStart: null)
        const schedules = await Schedule.find({ doctorId: userId, weekStart: null });

        // Gộp nhiều schedule cùng dayOfWeek → lấy cái đầu tiên (hoặc merge nếu cần)
        const scheduleMap = {};
        for (const s of schedules) {
            if (scheduleMap[s.dayOfWeek] === undefined) {
                scheduleMap[s.dayOfWeek] = {
                    dayOfWeek: s.dayOfWeek,
                    startTime: s.startTime,
                    endTime: s.endTime,
                    isWorking: true,
                };
            }
        }

        const newSchedule = Object.values(scheduleMap);
        doctorProfile.schedule = newSchedule;
        await doctorProfile.save();
    } catch (err) {
        console.error("[syncDoctorSchedule] Failed:", err.message);
    }
};

export const getSchedules = async (req, res, next) => {
    try {
        const { weekStart } = req.query;
        let query = { doctorId: req.params.doctorId };
        
        if (weekStart !== undefined) {
            query.$or = [{ weekStart: weekStart }, { weekStart: null }];
        } else {
            query.weekStart = null;
        }

        const schedules = await Schedule.find(query);
        return apiResponse(res, 200, "Schedules retrieved", schedules);
    } catch (error) {
        next(error);
    }
};

// Admin only: Get all schedules (supports week filter)
export const getAllSchedules = async (req, res, next) => {
    try {
        const { weekStart } = req.query;
        let query = {};
        
        if (weekStart !== undefined) {
            query.$or = [{ weekStart: weekStart }, { weekStart: null }];
        } else {
            query.weekStart = null;
        }

        const schedules = await Schedule.find(query);
        return apiResponse(res, 200, "All schedules retrieved", schedules);
    } catch (error) {
        next(error);
    }
};

export const getAvailability = async (req, res, next) => {
    try {
        const { doctorId, date, serviceId } = req.query;
        const result = await computeDoctorAvailability({ doctorId, date, serviceId });
        if (!result.valid) {
            return res.status(400).json({ success: false, message: result.message });
        }
        return apiResponse(res, 200, "Availability retrieved", result);
    } catch (error) {
        next(error);
    }
};

export const createSchedule = async (req, res, next) => {
    try {
        // Nếu admin truyền doctorId qua body → dùng đó; ngược lại lấy từ req.user.id (doctor tự tạo)
        const targetUserId = (req.user.role === "admin" && req.body.doctorId)
            ? req.body.doctorId
            : req.user.id;

        const { doctorId: _ignored, ...scheduleData } = req.body;
        if (!scheduleData.weekStart) {
             return res.status(400).json({ success: false, message: "Bắt buộc phải chọn tuần" });
        }
        const schedule = await Schedule.create({ ...scheduleData, doctorId: targetUserId });
        emitScheduleChanged("created", schedule);
        return apiResponse(res, 201, "Schedule created", schedule);
    } catch (error) {
        next(error);
    }
};

export const updateSchedule = async (req, res, next) => {
    try {
        const schedule = await Schedule.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (schedule && !schedule.weekStart) {
            await syncDoctorSchedule(schedule.doctorId);
        }
        emitScheduleChanged("updated", schedule);
        return apiResponse(res, 200, "Schedule updated", schedule);
    } catch (error) {
        next(error);
    }
};

export const deleteSchedule = async (req, res, next) => {
    try {
        const schedule = await Schedule.findById(req.params.id);
        if (schedule) {
            await Schedule.findByIdAndDelete(req.params.id);
            emitScheduleChanged("deleted", schedule);
        }
        return apiResponse(res, 200, "Schedule deleted");
    } catch (error) {
        next(error);
    }
};

// Admin only: Bulk create/update schedules for multiple doctors and days
export const bulkCreateSchedules = async (req, res, next) => {
    try {
        const { doctorIds, days, startTime, endTime, maxSlots, weekStart } = req.body;

        if (!doctorIds || !days || !startTime || !endTime || !weekStart) {
            return res.status(400).json({ success: false, message: "Missing required fields (including weekStart)" });
        }

        const results = [];

        for (const doctorId of doctorIds) {
            for (const dayOfWeek of days) {
                // Remove existing schedule for this doctor, day, and specific week
                await Schedule.deleteMany({ doctorId, dayOfWeek, weekStart });

                const schedule = await Schedule.create({
                    doctorId,
                    dayOfWeek,
                    startTime,
                    endTime,
                    maxSlots: maxSlots || 10,
                    weekStart
                });
                results.push(schedule);
                emitScheduleChanged("bulk-upserted", schedule);
            }
        }

        return apiResponse(res, 201, `Successfully created ${results.length} schedule entries`, results);
    } catch (error) {
        next(error);
    }
};
