import { env } from "../config/env.js";

import ApiError from "../utils/ApiError.js";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

const allowedOrigins = new Set(env.CLIENT_ORIGINS);

export function csrfProtection(req, _res, next) {
  if (SAFE_METHODS.has(req.method)) {
    return next();
  }

  const origin = req.get("Origin");

  const csrfHeader = req.get("X-CSRF-Token");

  if (!origin || !allowedOrigins.has(origin) || csrfHeader !== "resume-app") {
    return next(
      new ApiError(
        403,

        "Request origin or CSRF header is invalid.",

        [],

        "CSRF_REJECTED",
      ),
    );
  }

  next();
}

export default csrfProtection;
