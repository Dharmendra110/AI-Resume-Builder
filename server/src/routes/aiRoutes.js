import { Router } from "express";

import { rateLimit } from "express-rate-limit";

import {
  analyzeResume,
  analyzeResumeLegacy,
  improveText,
  quota,
  providers,
  listModels,
  health,
  runAITask,
} from "../controllers/aiController.js";

import {
  analyzeResumeSchema,
  improveTextSchema,
} from "../validators/aiValidator.js";

import { aiTaskSchema } from "../validators/aiTaskValidator.js";

import authenticate from "../middlewares/authenticate.js";

import authorize from "../middlewares/authorize.js";

import validate from "../middlewares/validate.js";

import { aiLimiter } from "../middlewares/rateLimiter.js";

import requestCancellation from "../middlewares/requestCancellation.js";

import ApiError from "../utils/ApiError.js";

import { env } from "../config/env.js";

function requireJson(req, res, next) {
  if (!req.is("application/json")) {
    return next(
      new ApiError(
        415,
        "Content-Type must be application/json.",
        [],
        "UNSUPPORTED_MEDIA_TYPE",
      ),
    );
  }

  next();
}

export function requireAIEnabled(req, res, next) {
  if (!env.AI_ENABLED) {
    return next(
      new ApiError(503, "AI service is disabled.", [], "AI_UNAVAILABLE"),
    );
  }

  next();
}

function noStore(req, res, next) {
  res.setHeader("Cache-Control", "no-store");

  next();
}

const discoveryLimiter = rateLimit({
  windowMs: 60000,
  limit: 5,

  standardHeaders: "draft-8",

  legacyHeaders: false,
});

const router = Router();

router.use(authenticate);
router.use(noStore);
router.get("/quota", quota);
router.get("/providers", providers);
router.post(
  "/tasks",
  aiLimiter,
  requireAIEnabled,
  requireJson,
  validate(aiTaskSchema),
  requestCancellation,
  runAITask,
);

router.post(
  "/analyze",
  aiLimiter,
  requireAIEnabled,
  validate(analyzeResumeSchema),
  requestCancellation,
  analyzeResume,
);

router.post(
  "/improve-text",
  aiLimiter,
  requireAIEnabled,
  validate(improveTextSchema),
  requestCancellation,
  improveText,
);

router.get(
  "/models",
  authorize("admin"),
  discoveryLimiter,
  requireAIEnabled,
  requestCancellation,
  listModels,
);

router.get("/health", authorize("admin"), health);

// Deprecated diagnostic alias.

router.get("/test", authorize("admin"), health);

// =====================================
// LEGACY ROUTES
// =====================================

export const legacyAIRoutes = Router();

legacyAIRoutes.post(
  "/analyze",
  authenticate,
  noStore,
  aiLimiter,
  requireAIEnabled,
  validate(analyzeResumeSchema),
  requestCancellation,
  analyzeResumeLegacy,
);

legacyAIRoutes.post(
  "/improve-text",
  authenticate,
  noStore,
  aiLimiter,
  requireAIEnabled,
  validate(improveTextSchema),
  requestCancellation,
  improveText,
);

legacyAIRoutes.get(
  "/test-ai",
  authenticate,
  noStore,
  authorize("admin"),
  health,
);

legacyAIRoutes.get(
  "/list-models",
  authenticate,
  noStore,
  authorize("admin"),
  discoveryLimiter,
  requireAIEnabled,
  requestCancellation,
  listModels,
);

export default router;
