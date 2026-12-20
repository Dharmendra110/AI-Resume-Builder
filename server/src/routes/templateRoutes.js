import { Router } from "express";
import compression from "compression";
import authenticate from "../middlewares/authenticate.js";
import ApiResponse from "../utils/ApiResponse.js";
import { getTemplateCatalog } from "../constants/templateCatalog.js";

const router = Router();
// Only immutable, account-independent catalog data; never cache authentication.
const catalogJSON = JSON.stringify(
  new ApiResponse(200, getTemplateCatalog(), "Templates loaded."),
);
const compressCatalog = compression({
  threshold: 1024,
  level: 4,
  filter(req, res) {
    return (
      res.statusCode === 200 &&
      !res.getHeader("Set-Cookie") &&
      res.locals.staticCatalog === true &&
      compression.filter(req, res)
    );
  },
});
router.get("/", authenticate, compressCatalog, (_req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.locals.staticCatalog = true;
  return res.status(200).type("application/json").send(catalogJSON);
});
export default router;
