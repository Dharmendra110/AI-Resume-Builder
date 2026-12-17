import ApiError from "../utils/ApiError.js";

const ALLOWED_SOURCES = new Set(["body", "query", "params"]);

export function validate(schema, source = "body") {
  if (!ALLOWED_SOURCES.has(source)) {
    throw new TypeError(`Unsupported validation source: ${source}`);
  }

  return (req, res, next) => {
    const result = schema.safeParse(req[source] ?? {});

    if (!result.success) {
      const errors = result.error.issues.map((issue) => ({
        field: issue.path.join(".") || source,
        message: issue.message,
      }));

      return next(
        new ApiError(
          400,
          "Request validation failed.",
          errors,
          "VALIDATION_ERROR",
        ),
      );
    }

    req.validated = {
      ...req.validated,
      [source]: result.data,
    };

    return next();
  };
}

export default validate;
