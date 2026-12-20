import Resume from "../models/Resume.js";

import ATSAnalysis from "../models/ATSAnalysis.js";

import ApiError from "../utils/ApiError.js";

import { toClientResume } from "../mappers/resumeMapper.js";

import { analyzeResumeATS } from "./ats/atsEngine.js";

import { generateATSFeedback } from "./ats/atsAIService.js";

// ====================================
// OWNER VERIFICATION
// ====================================

async function findOwnedResume(userId, clientId, { idOnly = false } = {}) {
  const query = Resume.findOne({ userId, clientId });
  const resume = await (idOnly ? query.select("_id").lean() : query);

  if (!resume) {
    throw new ApiError(404, "Resume not found.", [], "RESUME_NOT_FOUND");
  }

  return resume;
}

// ====================================
// CREATE ATS ANALYSIS
// ====================================

export async function createATSAnalysis(payload, context) {
  const { userId, requestId, signal } = context;

  const document = await findOwnedResume(userId, payload.resumeId);

  const resume = toClientResume(document);
  const revision = resume.revision;

  if (!Number.isSafeInteger(revision) || revision < 0) {
    throw new ApiError(
      500,
      "Invalid stored resume revision.",
      [],
      "INVALID_RESUME_REVISION",
    );
  }

  const analysis = analyzeResumeATS({
    resume,

    targetRole: payload.targetRole,

    jobDescription: payload.jobDescription,

    requirements: payload.requirements,
  });

  signal?.throwIfAborted();

  // Save the deterministic result first.
  // AI is optional and cannot change the score.

  const stored = await ATSAnalysis.create({
    ...analysis,

    userId,
    resumeId: document._id,
    resumeClientId: resume.id,
    resumeRevision: revision,
  });

  let aiStatus = "not_requested";
  let aiErrorCode = "";
  let aiMeta = null;

  if (payload.includeAI) {
    try {
      const feedback = await generateATSFeedback({
        resume,
        analysis,
        userId,
        requestId,
        signal,
      });

      stored.aiRecommendations = feedback.recommendations;

      stored.aiProvider = feedback.provider;

      stored.aiModel = feedback.model;

      await stored.save();

      aiStatus = "success";

      aiMeta = feedback.meta;
    } catch (error) {
      // Preserve the deterministic analysis.

      aiStatus = signal?.aborted ? "cancelled" : "unavailable";

      aiErrorCode = error.code ?? "AI_FEEDBACK_FAILED";
    }
  }

  return {
    analysis: stored.toJSON(),

    meta: {
      aiStatus,
      aiErrorCode,
      aiMeta,
    },
  };
}

// ====================================
// GET ATS ANALYSIS HISTORY
// ====================================

export async function listATSAnalyses(userId, { resumeId, page, limit }) {
  const resume = await findOwnedResume(userId, resumeId, { idOnly: true });

  const filter = {
    userId,

    resumeId: resume._id,
  };

  const [analyses, total] = await Promise.all([
    ATSAnalysis.find(filter)
      .select(
        "score level mode targetRole resumeRevision engineVersion comparisonKey createdAt resumeClientId",
      )
      .sort({
        createdAt: -1,
        _id: -1,
      })
      .skip((page - 1) * limit)
      .limit(limit),

    ATSAnalysis.countDocuments(filter),
  ]);

  return {
    analyses: analyses.map((item) => item.toJSON()),

    meta: {
      page,
      limit,
      total,

      totalPages: Math.ceil(total / limit),
    },
  };
}

// ====================================
// GET SINGLE ATS ANALYSIS
// ====================================

export async function getATSAnalysis(userId, id) {
  const analysis = await ATSAnalysis.findOne({
    _id: id,
    userId,
  });

  if (!analysis) {
    throw new ApiError(
      404,
      "ATS analysis not found.",
      [],
      "ATS_ANALYSIS_NOT_FOUND",
    );
  }

  // Prevent access to orphaned analyses
  // after their source resume is deleted.

  await findOwnedResume(userId, analysis.resumeClientId, { idOnly: true });

  return analysis;
}

// ====================================
// SCORE COMPARISON
// ====================================

export function compareAnalysisData(previous, current) {
  const comparable =
    previous.resumeClientId === current.resumeClientId &&
    previous.comparisonKey === current.comparisonKey &&
    previous.engineVersion === current.engineVersion &&
    new Date(previous.createdAt).getTime() <=
      new Date(current.createdAt).getTime();

  if (!comparable) {
    return {
      comparable: false,

      message:
        "Select chronological analyses of the same resume using identical job requirements and scoring version.",
    };
  }

  const categories = current.categories.map((item) => {
    const old = previous.categories.find((category) => category.id === item.id);

    const difference =
      typeof old?.score === "number" && typeof item.score === "number"
        ? item.score - old.score
        : null;

    return {
      id: item.id,

      label: item.label,

      previousScore: old?.score ?? null,

      currentScore: item.score,

      difference,
    };
  });

  return {
    comparable: true,

    previousScore: previous.score,

    currentScore: current.score,

    difference: current.score - previous.score,

    categories,
  };
}

export async function compareATSAnalyses(userId, { previousId, currentId }) {
  const [previous, current] = await Promise.all([
    getATSAnalysis(userId, previousId),

    getATSAnalysis(userId, currentId),
  ]);

  const comparison = compareAnalysisData(previous.toJSON(), current.toJSON());

  if (!comparison.comparable) {
    throw new ApiError(400, comparison.message, [], "ATS_NOT_COMPARABLE");
  }

  return comparison;
}

// ====================================
// DELETE ANALYSIS
// ====================================

export async function deleteATSAnalysis(userId, id) {
  const analysis = await getATSAnalysis(userId, id);

  await ATSAnalysis.deleteOne({
    _id: analysis._id,
    userId,
  });
}
