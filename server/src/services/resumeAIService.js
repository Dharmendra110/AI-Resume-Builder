import Resume from "../models/Resume.js";

import ApiError from "../utils/ApiError.js";

import { aiEngine } from "./ai/aiService.js";

import { getProviders } from "./ai/providerRegistry.js";

import { reserveAIQuota } from "./ai/aiQuotaService.js";

import { buildTaskPrompt } from "../prompts/core/promptBuilder.js";

import {
  getTaskResponseSchema,
  getProviderJSONSchema,
} from "../validators/aiTaskResponseValidator.js";

import { minimizePersonalData } from "../utils/ai/sanitizeAIInput.js";

import { AI_TASK, AI_LIMITS } from "../constants/aiTasks.js";

import {
  createAIHistory,
  completeAIHistory,
  failAIHistory,
  safelyUpdateHistory,
} from "./ai/aiHistoryService.js";

import { buildResumePrompt } from "../prompts/resumePrompt.js";

import {
  analyzeResumeResponseSchema,
  analyzeResumeJSONSchema,
} from "../validators/aiResponseValidator.js";

async function resolveResumeId(userId, clientId) {
  if (!clientId) {
    return null;
  }

  const resume = await Resume.findOne({
    userId,

    clientId,
  }).select("_id");

  if (!resume) {
    throw new ApiError(404, "Resume not found.", [], "RESUME_NOT_FOUND");
  }

  return resume._id;
}

// =====================================
// TRACKED AI REQUEST
// =====================================

export async function executeTrackedTask({
  userId,
  requestId,
  task,
  section = "",
  clientResumeId,
  systemInstruction,
  promptVersion = "1.0.0",
  providerPreference = "auto",
  prompt,
  schema,
  jsonSchema,
  signal,
}) {
  const providers = getProviders();

  if (!providers.length) {
    throw new ApiError(503, "AI service is disabled.", [], "AI_UNAVAILABLE");
  }

  if (
    providerPreference !== "auto" &&
    !providers.some((provider) => provider.name === providerPreference)
  ) {
    throw new ApiError(
      400,
      "Selected provider is unavailable.",
      [],
      "INVALID_AI_PROVIDER",
    );
  }

  const resumeId = await resolveResumeId(userId, clientResumeId);

  let history = null;

  let quota = null;

  const startedAt = Date.now();

  try {
    const result = await aiEngine.generate({
      prompt,
      schema,
      jsonSchema,
      systemInstruction,
      providerPreference,
      signal,

      onAccepted: async () => {
        quota = await reserveAIQuota(userId);

        history = await createAIHistory({
          userId,
          resumeId,
          requestId,
          task,
          section,
          promptVersion,
        });
      },
    });

    if (history) {
      await safelyUpdateHistory(() =>
        completeAIHistory(history, result, Date.now() - startedAt),
      );
    }

    return {
      data: result.data,

      meta: {
        provider: result.provider,

        model: result.model,
        promptVersion,

        attempts: result.attempts,

        fallbackUsed: result.fallbackUsed,

        durationMs: Date.now() - startedAt,

        usage: result.usage,

        quota,
      },
    };
  } catch (error) {
    if (history) {
      await safelyUpdateHistory(() =>
        failAIHistory(history, error, Date.now() - startedAt),
      );
    }

    throw error;
  }
}

// =====================================
// IMPROVE INDIVIDUAL TEXT FIELD
// =====================================

export function improveTextService(payload, context) {
  const maxLength =
    payload.section === "summary" ? AI_LIMITS.summary : AI_LIMITS.description;

  const prompt = buildTaskPrompt(
    AI_TASK.IMPROVE_TEXT,

    {
      section: payload.section,

      text: minimizePersonalData(payload.text, maxLength),

      resumeType: payload.resumeType,

      targetRole: "",

      tone: "professional",

      maxLength,
    },
  );

  const schema = getTaskResponseSchema(
    AI_TASK.IMPROVE_TEXT,

    { maxLength },
  );

  return executeTrackedTask({
    ...context,

    task: AI_TASK.IMPROVE_TEXT,

    section: payload.section,

    clientResumeId: payload.resumeId,

    providerPreference: payload.provider,

    prompt: prompt.prompt,

    systemInstruction: prompt.systemInstruction,

    promptVersion: prompt.version,

    schema,

    jsonSchema: getProviderJSONSchema(schema),
  });
}

// =====================================
// FULL RESUME ANALYSIS
// =====================================

export function analyzeResumeService(payload, context) {
  const {
    personalInfo,
    education,
    experience,
    projects,
    skills,
    certifications,
    template,
    type,
    resumeType,
  } = payload;

  // Minimize personal data shared with
  // external AI providers.

  const prompt = buildResumePrompt(
    {
      personalInfo: {
        jobTitle: personalInfo?.jobTitle ?? "",

        summary: payload.summary ?? personalInfo?.summary ?? "",
      },

      education,

      experience,

      projects,

      skills,

      certifications,
    },

    template === "modern"
      ? "template2"
      : template === "classic"
        ? "template1"
        : template,

    resumeType ?? type ?? "fresher",
  );

  return executeTrackedTask({
    ...context,

    task: "analyze_resume",

    clientResumeId: payload.resumeId,

    providerPreference: payload.provider,

    prompt: `${prompt}\nReturn experience as an array, even when empty.`,

    schema: analyzeResumeResponseSchema,

    jsonSchema: analyzeResumeJSONSchema,
  }).then((result) => ({
    ...result,

    data: {
      ...result.data,

      // Never replace original contact
      // information with AI-generated data.

      personalInfo: {
        ...personalInfo,

        summary:
          typeof result.data.personalInfo?.summary === "string"
            ? result.data.personalInfo.summary
            : (payload.summary ?? personalInfo?.summary ?? ""),
      },
    },
  }));
}
