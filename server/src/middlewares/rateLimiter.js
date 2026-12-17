import { rateLimit } from "express-rate-limit";

import { env } from "../config/env.js";

import ApiError from "../utils/ApiError.js";

function createLimiter({ limit, code, message }) {
  return rateLimit({
    windowMs: env.RATE_LIMIT_WINDOW_MS,

    limit,

    standardHeaders: "draft-8",

    legacyHeaders: false,

    handler(req, res, next) {
      next(new ApiError(429, message, [], code));
    },
  });
}

export const apiLimiter = createLimiter({
  limit: env.RATE_LIMIT_MAX,

  code: "RATE_LIMIT_EXCEEDED",

  message: "Too many requests. Please try again later.",
});

export const aiLimiter = createLimiter({
  limit: env.AI_RATE_LIMIT_MAX,

  code: "AI_RATE_LIMIT_EXCEEDED",

  message: "AI request limit reached. Please try again later.",
});

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,

 limit: env.AUTH_RATE_LIMIT_MAX,

  standardHeaders: "draft-8",

  legacyHeaders: false,

  handler(req, res, next) {
    next(
      new ApiError(
        429,
        "Too many authentication attempts.",
        [],
        "AUTH_RATE_LIMIT"
      )
    );
  },
});

export const refreshLimiter = rateLimit({
  windowMs: 60 * 1000,

 limit: env.REFRESH_RATE_LIMIT_MAX,

  standardHeaders: "draft-8",

  legacyHeaders: false,

  handler(req, res, next) {
    next(
      new ApiError(
        429,
        "Too many session refresh requests.",
        [],
        "REFRESH_RATE_LIMIT"
      )
    );
  },
});