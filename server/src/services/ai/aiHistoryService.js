import AIHistory
  from "../../models/AIHistory.js";

import logger
  from "../../utils/logger.js";

function safeTokenCount(value) {
  return Number.isSafeInteger(value) &&
    value >= 0

    ? value
    : null;
}

export async function createAIHistory({
  userId,
  resumeId = null,
  requestId,
  task,
  section = "",
  promptVersion = "legacy",
}) {
  return AIHistory.create({
    userId,
    resumeId,
    requestId,
    task,
    section,
    status: "pending",
    promptVersion,
  });
}

export async function completeAIHistory(
  history,
  result,
  durationMs
) {
  history.status = "success";

  history.provider =
    result.provider;

  history.model =
    result.model;

  history.durationMs =
    durationMs;

  history.attempts =
    result.attempts;

  history.fallbackUsed =
    result.fallbackUsed;

  history.usage = {
    inputTokens: safeTokenCount(
      result.usage?.inputTokens
    ),

    outputTokens: safeTokenCount(
      result.usage?.outputTokens
    ),

    totalTokens: safeTokenCount(
      result.usage?.totalTokens
    ),
  };

  await history.save();
}

export async function failAIHistory(
  history,
  error,
  durationMs
) {
  history.status =
    error.code === "AI_CANCELLED"
      ? "cancelled"
      : "failed";

  history.durationMs = durationMs;

  history.errorCode =
    error.code || "AI_REQUEST_FAILED";

  await history.save();
}

export async function safelyUpdateHistory(
  operation
) {
  try {
    await operation();

  } catch (error) {
    logger.error(
      "Unable to update AI history",
      {
        errorType: error.name,
      }
    );
  }
}