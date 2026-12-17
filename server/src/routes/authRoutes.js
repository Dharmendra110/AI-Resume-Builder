import { Router } from "express";

import {
  register,
  login,
  refresh,
  logout,
  getMe,
  updateProfile,
} from "../controllers/authController.js";

import {
  registerSchema,
  loginSchema,
  updateProfileSchema,
} from "../validators/authValidator.js";

import { authLimiter, refreshLimiter } from "../middlewares/rateLimiter.js";

import authenticate from "../middlewares/authenticate.js";

import validate from "../middlewares/validate.js";

const router = Router();

// Never cache authentication responses.

router.use((req, res, next) => {
  res.setHeader("Cache-Control", "no-store");

  next();
});

router.post("/register", authLimiter, validate(registerSchema), register);

router.post("/login", authLimiter, validate(loginSchema), login);

router.post("/refresh", refreshLimiter, refresh);

router.post("/logout", logout);

router.get("/me", authenticate, getMe);

router.patch(
  "/profile",
  authenticate,
  validate(updateProfileSchema),
  updateProfile,
);

export default router;
