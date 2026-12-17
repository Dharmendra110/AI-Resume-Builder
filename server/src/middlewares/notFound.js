import ApiError from "../utils/ApiError.js";

export const notFound = (req, res, next) => {
  next(
    new ApiError(
      404,
      "Requested API endpoint was not found.",
      [],
      "ROUTE_NOT_FOUND",
    ),
  );
};

export default notFound;
