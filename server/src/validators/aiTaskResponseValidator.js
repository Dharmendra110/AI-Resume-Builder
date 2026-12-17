import { z } from "zod";

import {
  AI_TASK,
  AI_LIMITS,
  AI_TEXT_SECTIONS,
  AI_SKILL_CATEGORIES,
} from "../constants/aiTasks.js";

const shortText = z
  .string()
  .trim()
  .min(1)
  .max(500);

const textArray = (maxItems = 30) =>
  z.array(shortText)
    .max(maxItems);

export const summaryResponseSchema =
  z.object({
    summary: z
      .string()
      .trim()
      .min(1)
      .max(AI_LIMITS.summary),

    reason:
      shortText,
  }).strict();

export const bulletsResponseSchema =
  z.object({
    bullets: z
      .array(
        z.string()
          .trim()
          .min(1)
          .max(AI_LIMITS.bulletLength)
      )
      .min(1)
      .max(AI_LIMITS.bulletPoints),

    reason:
      shortText,
  }).strict();

export const skillsResponseSchema =
  z.object({
    suggestions: z
      .array(
        z.object({
          skill: z
            .string()
            .trim()
            .min(1)
            .max(100),

          category:
            z.enum(AI_SKILL_CATEGORIES),

          status: z.enum([
            "supported",
            "learning_recommendation",
          ]),

          evidence: z
            .string()
            .max(500),

          reason:
            shortText,
        }).strict()
      )
      .max(AI_LIMITS.skillSuggestions),
  }).strict();

  
export function getProviderJSONSchema(
  schema
) {
  const result = z.toJSONSchema(
    schema
  );

  // Some provider implementations do
  // not accept the dialect metadata.

  delete result.$schema;

  return result;
}

export const jobResponseSchema =
  z.object({
    jobTitle:
      z.string().max(200),

    requiredSkills:
      textArray(40),

    preferredSkills:
      textArray(40),

    responsibilities:
      textArray(30),

    qualifications:
      textArray(30),

    keywords:
      textArray(50),

    experienceRequirement:
      z.string().max(300),
  }).strict();

export const tailoringResponseSchema =
  z.object({
    suggestions: z
      .array(
        z.object({
          section:
            z.enum(AI_TEXT_SECTIONS),

          itemId:
            z.string().max(100),

          field: z.enum([
            "summary",
            "description",
          ]),

          suggestedText: z
            .string()
            .trim()
            .min(1)
            .max(AI_LIMITS.description),

          reason:
            shortText,

          evidence: z
            .string()
            .max(500),
        }).strict()
      )
      .max(AI_LIMITS.tailoringSuggestions),

    missingRequirements:
      textArray(30),

    overview:
      z.string().max(1000),
  }).strict();

export function getTaskResponseSchema(
  task,
  context = {}
) {
  switch (task) {
    case AI_TASK.GENERATE_SUMMARY:
      return summaryResponseSchema;

    case AI_TASK.GENERATE_BULLETS:
      return bulletsResponseSchema;

    case AI_TASK.SUGGEST_SKILLS:
      return skillsResponseSchema;

    case AI_TASK.ANALYZE_JOB:
      return jobResponseSchema;

    case AI_TASK.TAILOR_RESUME:
      return tailoringResponseSchema;

    case AI_TASK.IMPROVE_TEXT:
      return z.object({
        text: z
          .string()
          .trim()
          .min(1)
          .max(
            context.maxLength ??
            AI_LIMITS.description
          ),
      }).strict();

    default:
      throw new Error(
        `No response schema for ${task}`
      );
  }
}

