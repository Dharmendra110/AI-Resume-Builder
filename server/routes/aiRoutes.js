import express from "express";

import {
    analyzeResume,testAI
} from "../controllers/aiController.js";

const router = express.Router();

router.get("/test-ai", testAI);
router.post("/analyze", analyzeResume);

export default router;