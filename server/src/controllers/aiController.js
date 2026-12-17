import ApiResponse from "../utils/ApiResponse.js";

import {
  analyzeResumeService,
  improveTextService,
} from "../services/resumeAIService.js";

import { executeAITask } from "../services/aiTaskService.js";

import { getAIQuota } from "../services/ai/aiQuotaService.js";

import {
  discoverAIModels,
  getAIHealth,
  getAIProviderOptions,
} from "../services/ai/aiDiscoveryService.js";

function getContext(req) {
  return {
    userId: req.user._id,

    requestId: req.requestId,

    signal: req.aiSignal,
  };
}

export async function runAITask(req, res) {
  const result = await executeAITask(
    req.validated.body,

    {
      userId: req.user._id,

      requestId: req.requestId,

      signal: req.aiSignal,
    },
  );

  if (res.destroyed || req.aiSignal?.aborted) {
    return;
  }

  return res.status(200).json(
    new ApiResponse(
      200,

      result.data,

      "AI task completed successfully.",

      result.meta,
    ),
  );
}

export async function analyzeResume(req, res) {
  const result = await analyzeResumeService(
    req.validated.body,

    getContext(req),
  );

  if (req.aiSignal?.aborted || res.destroyed) {
    return;
  }

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        result.data,
        "Resume analyzed successfully.",
        result.meta,
      ),
    );
}

export async function analyzeResumeLegacy(req, res) {
  const result = await analyzeResumeService(
    req.validated.body,

    getContext(req),
  );

  if (res.destroyed) return;

  return res.status(200).json(result.data);
}

export async function improveText(req, res) {
  const result = await improveTextService(
    req.validated.body,

    getContext(req),
  );

  if (req.aiSignal?.aborted || res.destroyed) {
    return;
  }

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        result.data,
        "Resume text improved successfully.",
        result.meta,
      ),
    );
}

export async function quota(req, res) {
  const data = await getAIQuota(req.user._id);

  return res.json(new ApiResponse(200, data, "AI quota fetched."));
}

export function providers(req, res) {
  return res.json(
    new ApiResponse(200, getAIProviderOptions(), "AI providers fetched."),
  );
}

export async function listModels(req, res) {
  const data = await discoverAIModels(req.aiSignal);

  if (res.destroyed) return;

  return res.json(new ApiResponse(200, data, "AI model discovery completed."));
}

export function health(req, res) {
  return res.json(
    new ApiResponse(200, getAIHealth(), "AI engine status fetched."),
  );
}
