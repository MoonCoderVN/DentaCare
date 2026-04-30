import express from "express";
import {
    createAppointment,
    getMyAppointments,
    getAppointmentById,
    cancelAppointment,
    completeAppointment,
    confirmAppointment,
    checkInAppointment,
    rescheduleAppointment,
    getAllAppointments,
} from "./appointment.controller.js";
import { protect } from "../../middlewares/authMiddleware.js";
import { authorize } from "../../middlewares/roleMiddleware.js";

const router = express.Router();

router.use(protect);

// Patient routes
router.post("/", authorize("patient"), createAppointment);
router.get("/", getMyAppointments);
router.get("/my", getMyAppointments);
router.get("/all", authorize("admin", "doctor"), getAllAppointments);
router.get("/:id", getAppointmentById);

// Reschedule & cancel
router.put("/:id/reschedule", rescheduleAppointment);
router.delete("/:id", cancelAppointment);
router.patch("/:id/cancel", cancelAppointment);

// Doctor/admin actions
router.patch("/:id/confirm", authorize("doctor", "admin"), confirmAppointment);
router.patch("/:id/checkin", authorize("doctor", "admin"), checkInAppointment);
router.patch("/:id/complete", authorize("doctor", "admin"), completeAppointment);

export default router;