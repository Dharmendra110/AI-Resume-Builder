import { z } from "zod";

import { ATS_LIMITS } from "../constants/ats.js";

const skillArray = z.array(z.string().trim().min(1).max(100)).max(100);

export const atsAnalyzeSchema = z
  .object({
    resumeId: z.string().uuid(),

    targetRole: z.string().trim().max(150).default(""),

    jobDescription: z
      .string()
      .trim()
      .max(ATS_LIMITS.jobDescription)
      .default(""),

    requirements: z
      .object({
        requiredSkills: skillArray.optional(),

        preferredSkills: skillArray.optional(),

        keywords: skillArray.optional(),
      })
      .strict()
      .default({}),

    includeAI: z.boolean().default(false),
  })
  .strict();

export const atsHistorySchema = z
  .object({
    resumeId: z.string().uuid(),

    page: z.coerce.number().int().min(1).max(10000).default(1),

    limit: z.coerce
      .number()
      .int()
      .min(1)
      .max(ATS_LIMITS.maxHistoryPageSize)
      .default(10),
  })
  .strict();

export const atsIdSchema = z
  .object({
    id: z.string().regex(/^[a-f0-9]{24}$/i),
  })
  .strict();

export const atsCompareSchema = z
  .object({
    previousId: z.string().regex(/^[a-f0-9]{24}$/i),

    currentId: z.string().regex(/^[a-f0-9]{24}$/i),
  })
  .strict();
// The PDF itself is never sent to the API.
export const externalDocumentSchema = z
  .object({
    text: z
      .string()
      .trim()
      .min(30)
      .max(40000)
      .refine((value) => /\p{L}/u.test(value), "No readable text found."),
    jobDescription: z
      .string()
      .trim()
      .max(ATS_LIMITS.jobDescription)
      .default(""),
  })
  .strict();
