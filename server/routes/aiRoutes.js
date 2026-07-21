import express from "express";

import {
    analyzeResume,testAI,listModels
} from "../controllers/aiController.js";

const router = express.Router();

router.get("/test-ai", testAI);
router.get("/list-models", listModels);
router.post("/analyze", analyzeResume);

export default router;