import { Router } from "express";
import healthRoutes from "./healthRoutes.js";
import aiRoutes from "./aiRoutes.js";
import authRoutes from "./authRoutes.js";
import resumeRoutes from "./resumeRoutes.js";
import atsRoutes from "./atsRoutes.js";
import templateRoutes from "./templateRoutes.js";
import metricsRoutes from "./metricsRoutes.js";

const router = Router();
router.use("/", healthRoutes);
router.use("/auth", authRoutes);
router.use("/resumes", resumeRoutes);
router.use("/templates", templateRoutes);
router.use("/ai", aiRoutes);
router.use("/ats", atsRoutes);
router.use("/metrics", metricsRoutes);

export default router;
