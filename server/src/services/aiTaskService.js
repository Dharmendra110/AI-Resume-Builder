import Resume from "../models/Resume.js";
import { getVisibleResume } from "./ats/atsEngine.js";
import ApiError from "../utils/ApiError.js";

import { AI_TASK, AI_LIMITS } from "../constants/aiTasks.js";

import { pickResumeFields } from "../mappers/resumeMapper.js";

import { executeTrackedTask } from "./resumeAIService.js";

import {
  buildResumeContext,
  buildItemContext,
} from "../utils/ai/buildResumeContext.js";

import { minimizePersonalData } from "../utils/ai/sanitizeAIInput.js";

import { buildTaskPrompt } from "../prompts/core/promptBuilder.js";

import {
  getTaskResponseSchema,
  getProviderJSONSchema,
} from "../validators/aiTaskResponseValidator.js";

import {
  createTextSuggestion,
  validateTailoringSuggestions,
  filterSkillSuggestions,
} from "../utils/ai/validateSuggestions.js";

// =====================================
// LOAD OWNED RESUME
// =====================================

async function loadResume(userId, payload) {
  if (!payload.resumeId) {
    return null;
  }

  const document = await Resume.findOne({
    userId,

    clientId: payload.resumeId,
  });

  if (!document) {
    throw new ApiError(404, "Resume not found.", [], "RESUME_NOT_FOUND");
  }

  if (payload.resume?.id && payload.resume.id !== payload.resumeId) {
    throw new ApiError(
      400,
      "Resume snapshot ID does not match.",
      [],
      "RESUME_ID_MISMATCH",
    );
  }

  // The snapshot is used only for AI generation.
  // It is never persisted by this service.

  if (payload.resume) {
    document.set(pickResumeFields(payload.resume));

    await document.validate();
  }

  return document.toJSON();
}

// =====================================
// BUILD TASK CONTEXT
// =====================================

function createContext(payload, resume) {
  const context = {
    targetRole: minimizePersonalData(payload.targetRole, AI_LIMITS.targetRole),

    tone: payload.tone,

    jobDescription: minimizePersonalData(
      payload.jobDescription,
      AI_LIMITS.jobDescription,
    ),

    resume: resume
      ? buildResumeContext(
          payload.task === AI_TASK.TAILOR_RESUME
            ? getVisibleResume(resume)
            : resume,
        )
      : null,
  };

  if (payload.task === AI_TASK.GENERATE_BULLETS) {
    const item = buildItemContext(
      context.resume,
      payload.section,
      payload.itemId,
    );

    if (!item) {
      throw new ApiError(
        404,
        "Resume section item was not found.",
        [],
        "RESUME_ITEM_NOT_FOUND",
      );
    }

    context.section = payload.section;

    context.item = item;
  }

  if (payload.task === AI_TASK.IMPROVE_TEXT) {
    const limit =
      payload.section === "summary" ? AI_LIMITS.summary : AI_LIMITS.description;

    context.maxLength = Math.min(payload.maxLength ?? limit, limit);

    context.section = payload.section;

    context.text = minimizePersonalData(payload.text, limit);

    context.resumeType = payload.resumeType;
  }

  return context;
}

// =====================================
// NORMALIZE TASK OUTPUT
// =====================================

function normalizeTaskOutput(task, data, resume, payload) {
  switch (task) {
    case AI_TASK.GENERATE_SUMMARY: {
      return {
        suggestions: [
          createTextSuggestion({
            section: "summary",

            field: "summary",

            originalText: resume.summary,

            suggestedText: data.summary,

            reason: data.reason,
          }),
        ],
      };
    }

    case AI_TASK.GENERATE_BULLETS: {
      const item = resume[payload.section].find(
        (value) => value.id === payload.itemId,
      );

      return {
        suggestions: [
          createTextSuggestion({
            section: payload.section,

            itemId: payload.itemId,

            field: "description",

            originalText: item.description,

            suggestedText: data.bullets.join("\n"),

            reason: data.reason,
          }),
        ],
      };
    }

    case AI_TASK.SUGGEST_SKILLS:
      return {
        suggestions: filterSkillSuggestions(data.suggestions, resume),
      };

    case AI_TASK.TAILOR_RESUME:
      return {
        suggestions: validateTailoringSuggestions(data.suggestions, resume),

        missingRequirements: data.missingRequirements,

        overview: data.overview,
      };

    case AI_TASK.ANALYZE_JOB:
      return data;

    case AI_TASK.IMPROVE_TEXT:
      return {
        text: data.text,
      };

    default:
      throw new ApiError(400, "Unsupported AI task.");
  }
}

// =====================================
// MAIN PUBLIC SERVICE
// =====================================

export async function executeAITask(payload, { userId, requestId, signal }) {
  const resume = await loadResume(userId, payload);

  const context = createContext(payload, resume);

  // =====================================
  // EMPTY RESUME PROTECTION
  // =====================================

  if (payload.task === AI_TASK.GENERATE_SUMMARY) {
    const evidence = context.resume;

    const hasEvidence =
      Boolean(evidence?.summary?.trim()) ||
      evidence?.education?.some(
        (item) => item.degree?.trim() || item.fieldOfStudy?.trim(),
      ) ||
      evidence?.experience?.some(
        (item) => item.jobTitle?.trim() || item.description?.trim(),
      ) ||
      evidence?.projects?.some(
        (item) =>
          item.title?.trim() ||
          item.description?.trim() ||
          item.technologies?.length > 0,
      ) ||
      evidence?.skills?.technical?.length > 0 ||
      evidence?.skills?.soft?.length > 0 ||
      evidence?.skills?.tools?.length > 0;

    if (!hasEvidence) {
      throw new ApiError(
        400,
        "Add education, experience, projects or skills before generating a summary.",
        [],
        "INSUFFICIENT_RESUME_CONTEXT",
      );
    }
  }

  // =====================================
  // EMPTY BULLET GENERATION PROTECTION
  // =====================================

  if (payload.task === AI_TASK.GENERATE_BULLETS) {
    const item = context.item;

    let hasEvidence = false;

    // Experience validation
    if (payload.section === "experience") {
      hasEvidence = Boolean(item?.description?.trim());
    }

    // Project validation
    if (payload.section === "projects") {
      hasEvidence = Boolean(item?.description?.trim());
    }

    if (!hasEvidence) {
      throw new ApiError(
        400,
        "Add details about your work or project before generating bullet points.",
        [],
        "INSUFFICIENT_RESUME_CONTEXT",
      );
    }
  }

  // =====================================
  // BUILD PROMPT AND RESPONSE SCHEMA
  // =====================================

  const prompt = buildTaskPrompt(payload.task, context);

  const schema = getTaskResponseSchema(payload.task, context);

  // =====================================
  // EXECUTE AI REQUEST
  // =====================================

  const result = await executeTrackedTask({
    userId,

    requestId,

    task: payload.task,

    section:
      payload.section ??
      (payload.task === AI_TASK.GENERATE_SUMMARY ? "summary" : ""),

    clientResumeId: payload.resumeId,

    providerPreference: payload.provider,

    prompt: prompt.prompt,

    systemInstruction: prompt.systemInstruction,

    promptVersion: prompt.version,

    schema,

    jsonSchema: getProviderJSONSchema(schema),

    signal,
  });

  return {
    data: {
      task: payload.task,

      resumeId: payload.resumeId ?? null,

      ...normalizeTaskOutput(payload.task, result.data, resume, payload),
    },

    meta: result.meta,
  };
}
