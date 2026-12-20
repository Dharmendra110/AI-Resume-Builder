import ApiError from "../utils/ApiError.js";

import logger from "../utils/logger.js";

function normalizeError(error) {
  // Application-defined errors

  if (error instanceof ApiError) {
    return error;
  }

  // Invalid JSON request body

  if (error?.type === "entity.parse.failed") {
    return new ApiError(
      400,
      "Request contains invalid JSON.",
      [],
      "INVALID_JSON",
    );
  }

  // Request body too large

  if (error?.type === "entity.too.large") {
    return new ApiError(
      413,
      "Request body exceeds the allowed size.",
      [],
      "PAYLOAD_TOO_LARGE",
    );
  }

  if (error?.name === "VersionError") {
    return new ApiError(
      409,
      "The resource has changed. Reload before saving.",
      [],
      "VERSION_CONFLICT",
    );
  }

  // Mongoose invalid ObjectId or casting

  if (error?.name === "CastError") {
    return new ApiError(
      400,
      "Invalid resource identifier or field.",
      [],
      "INVALID_FIELD",
    );
  }

  // Mongoose validation error

  if (error?.name === "ValidationError") {
    return new ApiError(
      400,
      "Database validation failed.",
      Object.keys(error.errors ?? {}).map((field) => ({
        field,
        message: "Invalid field value.",
      })),
      "DATABASE_VALIDATION_ERROR",
    );
  }

  // MongoDB duplicate key

  if (error?.code === 11000) {
    return new ApiError(
      409,
      "A record with this value already exists.",
      [],
      "DUPLICATE_RECORD",
    );
  }

  // Database connection unavailable

  if (
    [
      "MongoServerSelectionError",
      "MongooseServerSelectionError",
      "MongoNetworkError",
      "MongoNetworkTimeoutError",
      "MongoWaitQueueTimeoutError",
      "MongoOperationTimeoutError",
    ].includes(error?.name)
  ) {
    return new ApiError(
      503,
      "Database is temporarily unavailable.",
      [],
      "DATABASE_UNAVAILABLE",
    );
  }

  // Future JWT errors

  if (
    ["JsonWebTokenError", "TokenExpiredError", "NotBeforeError"].includes(
      error?.name,
    )
  ) {
    return new ApiError(
      401,
      "Authentication is invalid or expired.",
      [],
      "INVALID_TOKEN",
    );
  }

  // Unknown errors

  return new ApiError(
    500,
    "An internal server error occurred.",
    [],
    "INTERNAL_SERVER_ERROR",
  );
}

export const errorHandler = (error, req, res, next) => {
  // Response is already closed or completed
  if (res.destroyed || res.writableEnded) {
    return;
  }

  // Delegate partially sent responses to Express
  if (res.headersSent) {
    return next(error);
  }

  const normalized = normalizeError(error);

  const statusCode =
    Number.isInteger(normalized.statusCode) &&
    normalized.statusCode >= 400 &&
    normalized.statusCode <= 599
      ? normalized.statusCode
      : 500;

  if (statusCode >= 500) {
    logger.error("Request failed", {
      requestId: req.requestId,
      statusCode,
      code: normalized.code,
      errorType: error?.name || "Error",
    });
  }

  return res.status(statusCode).json({
    statusCode,
    success: false,
    message: normalized.message,
    code: normalized.code,
    errors: normalized.errors,
    requestId: req.requestId,
  });
};

export default errorHandler;
