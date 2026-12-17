import { Router } from "express";

import authenticate
  from "../middlewares/authenticate.js";

import authorize
  from "../middlewares/authorize.js";

import {
  getRuntimeMetrics,
} from "../controllers/metricsController.js";

const router = Router();

router.get(
  "/runtime",

  authenticate,

  authorize("admin"),

  getRuntimeMetrics
);

export default router;