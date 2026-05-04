import express from "express";
import { createExamResult, deleteExamResult, getByAppointment, updateExamResult, getByPatient } from "./examResult.controller.js";
import { protect } from "../../middlewares/authMiddleware.js";
import { authorize } from "../../middlewares/roleMiddleware.js";

const router = express.Router();

router.use(protect);

router.post("/", authorize("doctor"), createExamResult);
router.get("/by-patient", authorize("doctor", "admin"), getByPatient);
router.get("/appointment/:appointmentId", getByAppointment);
router.put("/:id", authorize("doctor", "admin"), updateExamResult);
router.delete("/:id", authorize("doctor", "admin"), deleteExamResult);

export default router;
