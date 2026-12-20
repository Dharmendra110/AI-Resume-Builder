import { env } from "../config/env.js";
import { Router } from "express";

import { rateLimit } from "express-rate-limit";

import authenticate from "../middlewares/authenticate.js";

import validate from "../middlewares/validate.js";

import requestCancellation from "../middlewares/requestCancellation.js";

import ApiError from "../utils/ApiError.js";

import {
  atsAnalyzeSchema,
  externalDocumentSchema,
  atsHistorySchema,
  atsIdSchema,
  atsCompareSchema,
} from "../validators/atsValidator.js";

import {
  analyzeATS,
  analyzeExternalATS,
  getATSHistory,
  getAnalysis,
  compareAnalyses,
  removeAnalysis,
} from "../controllers/atsController.js";

const router = Router();

const atsLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: env.ATS_RATE_LIMIT_MAX,
  standardHeaders: "draft-8",
  legacyHeaders: false,

  handler(req, res, next) {
    next(
      new ApiError(
        429,
        "Too many ATS analysis requests.",
        [],
        "ATS_RATE_LIMIT",
      ),
    );
  },
});

router.use(authenticate);

router.use((req, res, next) => {
  res.setHeader("Cache-Control", "no-store");
  next();
});

router.post(
  "/analyze",
  atsLimiter,
  validate(atsAnalyzeSchema),
  requestCancellation,
  analyzeATS,
);

router.post(
  "/analyze-document",
  atsLimiter,
  validate(externalDocumentSchema),
  analyzeExternalATS,
);

router.get("/history", validate(atsHistorySchema, "query"), getATSHistory);

router.get("/compare", validate(atsCompareSchema, "query"), compareAnalyses);

// Static routes must precede /:id.

router.get("/:id", validate(atsIdSchema, "params"), getAnalysis);

router.delete("/:id", validate(atsIdSchema, "params"), removeAnalysis);

export default router;
