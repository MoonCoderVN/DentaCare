import express from "express";
import { createInvoice, getInvoice, listInvoices, updateInvoice } from "./invoice.controller.js";
import { protect } from "../../middlewares/authMiddleware.js";
import { authorize } from "../../middlewares/roleMiddleware.js";

const router = express.Router();

router.use(protect);

router.get("/", authorize("patient", "admin"), listInvoices);
router.get("/:id", authorize("patient", "admin"), getInvoice);
router.post("/", authorize("admin"), createInvoice);
router.put("/:id", authorize("admin"), updateInvoice);

export default router;
