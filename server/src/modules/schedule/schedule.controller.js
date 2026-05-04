import Schedule from "./schedule.model.js";
import Doctor from "../doctor/doctor.model.js";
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
