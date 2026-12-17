import { env } from "./env.js";

import ApiError from "../utils/ApiError.js";

const allowedOrigins = new Set(env.CLIENT_ORIGINS);

export const corsOptions = {
  origin(origin, callback) {
    // Non-browser clients may omit Origin.
    // Authentication and CSRF are checked separately.

    if (!origin) {
      return callback(null, true);
    }

    if (allowedOrigins.has(origin)) {
      return callback(null, true);
    }

    return callback(
      new ApiError(403, "Origin is not allowed.", [], "CORS_NOT_ALLOWED"),
    );
  },

  credentials: true,

  methods: ["GET", "HEAD", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],

  allowedHeaders: ["Content-Type", "X-CSRF-Token", "X-Expected-Account"],

  exposedHeaders: [
    "X-Request-ID",
    "RateLimit",
    "RateLimit-Policy",
    "Retry-After",
  ],

  optionsSuccessStatus: 204,

  maxAge: 600,
};
