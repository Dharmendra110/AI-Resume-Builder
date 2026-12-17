import { z } from "zod";

import { executeTrackedTask } from "../resumeAIService.js";

import { buildResumeContext } from "../../utils/ai/buildResumeContext.js";

import { minimizePersonalData } from "../../utils/ai/sanitizeAIInput.js";

import { getProviderJSONSchema } from "../../validators/aiTaskResponseValidator.js";

import { buildATSPrompt } from "../../prompts/tasks/atsPrompt.js";

import { getVisibleResume } from "./atsEngine.js";

const responseSchema = z
  .object({
    recommendations: z
      .array(
        z
          .object({
            category: z.enum([
              "completeness",
              "keywords",
              "skills",
              "experience",
              "formatting",
              "content",
            ]),

            message: z.string().trim().min(1).max(800),
          })
          .strict(),
      )
      .max(8),
  })
  .strict();

export async function generateATSFeedback({
  resume,
  analysis,
  userId,
  requestId,
  signal,
}) {
  const safeAnalysis = {
    ...analysis,

    targetRole: minimizePersonalData(analysis.targetRole, 150),

    requirements: {
      ...analysis.requirements,

      requiredSkills: analysis.requirements.requiredSkills.map((value) =>
        minimizePersonalData(value, 100),
      ),

      preferredSkills: analysis.requirements.preferredSkills.map((value) =>
        minimizePersonalData(value, 100),
      ),

      unspecifiedSkills: analysis.requirements.unspecifiedSkills.map((value) =>
        minimizePersonalData(value, 100),
      ),

      keywords: analysis.requirements.keywords.map((value) =>
        minimizePersonalData(value, 100),
      ),
    },
  };

  // Minimize common contact identifiers in
  // free-text analysis data as well.

  const redactTree = (value) => {
    if (typeof value === "string") {
      return minimizePersonalData(value, 6000);
    }

    if (Array.isArray(value)) {
      return value.map(redactTree);
    }

    if (value && typeof value === "object") {
      return Object.fromEntries(
        Object.entries(value).map(([key, item]) => [key, redactTree(item)]),
      );
    }

    return value;
  };

  const prompt = buildATSPrompt({
    resume: buildResumeContext(getVisibleResume(resume)),

    analysis: redactTree(safeAnalysis),
  });

  const result = await executeTrackedTask({
    userId,

    requestId,

    task: "ats_analysis",

    section: "",

    clientResumeId: resume.id,

    providerPreference: "auto",

    systemInstruction: prompt.systemInstruction,

    prompt: prompt.prompt,

    promptVersion: "ats-1.0.0",

    schema: responseSchema,

    jsonSchema: getProviderJSONSchema(responseSchema),

    signal,
  });

  return {
    recommendations: result.data.recommendations,

    provider: result.meta.provider,

    model: result.meta.model,

    meta: result.meta,
  };
}
