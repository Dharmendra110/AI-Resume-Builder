import { z } from "zod";

import {
  AI_TASK,
  AI_TONES,
  AI_LIMITS,
  AI_TEXT_SECTIONS,
} from "../constants/aiTasks.js";

import {
  createResumeSchema,
} from "./resumeValidator.js";

const commonFields = {
  provider: z.enum([
    "auto",
    "gemini",
    "ollama-local",
    "ollama-cloud",
  ]).default("auto"),

  targetRole: z
    .string()
    .trim()
    .max(AI_LIMITS.targetRole)
    .default(""),

  tone:
    z.enum(AI_TONES)
      .default("professional"),
};

const resumeFields = {
  resumeId:
    z.string().uuid(),

  // Current unsaved canonical editor snapshot.
  // Ownership is separately verified.

  resume:
    createResumeSchema.optional(),
};

const optionalJobDescription = z
  .string()
  .trim()
  .max(AI_LIMITS.jobDescription)
  .default("");

const requiredJobDescription = z
  .string()
  .trim()
  .min(50)
  .max(AI_LIMITS.jobDescription);

const summarySchema = z.object({
  task:
    z.literal(AI_TASK.GENERATE_SUMMARY),

  ...commonFields,

  ...resumeFields,
}).strict();

const bulletsSchema = z.object({
  task:
    z.literal(AI_TASK.GENERATE_BULLETS),

  ...commonFields,

  ...resumeFields,

  section:
    z.enum(["experience", "projects"]),

  itemId:
    z.string().uuid(),
}).strict();

const skillsSchema = z.object({
  task:
    z.literal(AI_TASK.SUGGEST_SKILLS),

  ...commonFields,

  ...resumeFields,

  jobDescription:
    optionalJobDescription,
}).strict();

const analyzeJobSchema = z.object({
  task:
    z.literal(AI_TASK.ANALYZE_JOB),

  ...commonFields,

  jobDescription:
    requiredJobDescription,
}).strict();

const tailorSchema = z.object({
  task:
    z.literal(AI_TASK.TAILOR_RESUME),

  ...commonFields,

  ...resumeFields,

  jobDescription:
    requiredJobDescription,
}).strict();

const improveSchema = z.object({
  task:
    z.literal(AI_TASK.IMPROVE_TEXT),

  ...commonFields,

  resumeId:
    z.string().uuid(),

  section:
    z.enum(AI_TEXT_SECTIONS),

  itemId:
    z.string().uuid().optional(),

  text:
    z.string()
      .trim()
      .min(10)
      .max(AI_LIMITS.description),

  resumeType:
    z.enum(["fresher", "experienced"]),

  maxLength: z
    .number()
    .int()
    .min(50)
    .max(AI_LIMITS.description)
    .optional(),
}).strict();

export const aiTaskSchema =
  z.discriminatedUnion("task", [
    summarySchema,
    bulletsSchema,
    skillsSchema,
    analyzeJobSchema,
    tailorSchema,
    improveSchema,
  ]);