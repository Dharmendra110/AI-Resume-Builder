import { Router } from "express";

import authenticate from "../middlewares/authenticate.js";

import validate from "../middlewares/validate.js";

import {
  createResumeSchema,
  updateResumeSchema,
  resumeIdSchema,
  resumeListSchema,
  favoriteResumeSchema,
  deleteResumeSchema,
  duplicateResumeSchema,
  importResumesSchema,
} from "../validators/resumeValidator.js";

import {
  createResume,
  listResumes,
  getResume,
  updateResume,
  deleteResume,
  duplicateResume,
  favoriteResume,
  importResumes,
} from "../controllers/resumeController.js";

const router = Router();

router.use(authenticate);

router.use((req, res, next) => {
  res.setHeader("Cache-Control", "no-store");

  next();
});

router
  .route("/")
  .get(validate(resumeListSchema, "query"), listResumes)
  .post(validate(createResumeSchema), createResume);

// Static routes before dynamic routes.

router.post("/import", validate(importResumesSchema), importResumes);

router.post(
  "/:id/duplicate",
  validate(resumeIdSchema, "params"),
  validate(duplicateResumeSchema),
  duplicateResume,
);

router.patch(
  "/:id/favorite",
  validate(resumeIdSchema, "params"),
  validate(favoriteResumeSchema),
  favoriteResume,
);

router
  .route("/:id")
  .get(validate(resumeIdSchema, "params"), getResume)
  .patch(
    validate(resumeIdSchema, "params"),
    validate(updateResumeSchema),
    updateResume,
  )
  .delete(
    validate(resumeIdSchema, "params"),
    validate(deleteResumeSchema),
    deleteResume,
  );

export default router;
