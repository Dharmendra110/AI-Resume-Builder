import express from "express";
import { promptRefineHandler } from "../controllers/resumeController.js";

const router = express.Router();

// Route pattern binds: POST /api/v1/ai/refine
router.post("/ai/refine", promptRefineHandler);

export default router;