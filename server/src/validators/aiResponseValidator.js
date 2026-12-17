import { z } from "zod";

export const improveTextResponseSchema =
  z.object({
    text: z
      .string()
      .trim()
      .min(1)
      .max(6000),
  }).strict();


// Temporary Phase 14 compatibility.
// Canonical AI editing contract will
// be refined in Phase 18.

export const analyzeResumeResponseSchema =
  z.object({
    personalInfo:
      z.record(
        z.string(),
        z.unknown()
      ),

    education:
      z.array(z.unknown()),

    experience: z.union([
      z.array(z.unknown()),

      z.record(
        z.string(),
        z.unknown()
      ),
    ]),

    projects:
      z.array(z.unknown()),

    skills:
      z.record(
        z.string(),
        z.unknown()
      ),

    certifications:
      z.array(z.unknown())
        .optional(),
  }).passthrough();


// Small provider-side schema.
// Zod performs stronger final validation.

export const improveTextJSONSchema = {
  type: "object",

  properties: {
    text: {
      type: "string",
    },
  },

  required: ["text"],

  additionalProperties: false,
};

export const analyzeResumeJSONSchema = {
  type: "object",

  properties: {
    personalInfo: {
      type: "object",
    },

    education: {
      type: "array",
      items: {
        type: "object",
      },
    },

    experience: {
      type: "array",
      items: {
        type: "object",
      },
    },

    projects: {
      type: "array",
      items: {
        type: "object",
      },
    },

    skills: {
      type: "object",
    },

    certifications: {
      type: "array",
      items: {
        type: "object",
      },
    },
  },

  required: [
    "personalInfo",
    "education",
    "experience",
    "projects",
    "skills",
  ],
};