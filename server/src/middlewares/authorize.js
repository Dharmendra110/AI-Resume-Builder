import ApiError from "../utils/ApiError.js";

export const authorize =
  (...allowedRoles) =>
  (req, res, next) => {
    if (!req.user) {
      return next(
        new ApiError(
          401,
          "Authentication is required."
        )
      );
    }

    if (
      !allowedRoles.includes(
        req.user.role
      )
    ) {
      return next(
        new ApiError(
          403,
          "You do not have permission.",
          [],
          "ACCESS_DENIED"
        )
      );
    }

    next();
  };

export default authorize;