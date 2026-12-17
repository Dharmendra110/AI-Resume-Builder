export class ApiError extends Error {
  constructor(
    statusCode = 500,
    message = "Something went wrong",
    errors = [],
    code = "API_ERROR"
  ) {
    super(message);

    this.name = "ApiError";

    this.statusCode = statusCode;

    this.success = false;

    this.code = code;

    this.errors = errors;

    Error.captureStackTrace?.(
      this,
      this.constructor
    );
  }
}

export default ApiError;