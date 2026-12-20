import { analyzeExternalDocument } from "../services/ats/externalDocumentAnalyzer.js";
import ApiResponse from "../utils/ApiResponse.js";

import {
  createATSAnalysis,
  listATSAnalyses,
  getATSAnalysis,
  compareATSAnalyses,
  deleteATSAnalysis,
} from "../services/atsService.js";

export async function analyzeATS(req, res) {
  const result = await createATSAnalysis(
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

  return res.status(201).json(
    new ApiResponse(
      201,

      result.analysis,

      "ATS analysis completed.",

      result.meta,
    ),
  );
}

export async function getATSHistory(req, res) {
  const result = await listATSAnalyses(
    req.user._id,

    req.validated.query,
  );

  return res.json(
    new ApiResponse(
      200,

      result.analyses,

      "ATS history fetched.",

      result.meta,
    ),
  );
}

export async function getAnalysis(req, res) {
  const result = await getATSAnalysis(
    req.user._id,

    req.validated.params.id,
  );

  return res.json(
    new ApiResponse(
      200,

      result.toJSON(),

      "ATS analysis fetched.",
    ),
  );
}

export async function compareAnalyses(req, res) {
  const result = await compareATSAnalyses(
    req.user._id,

    req.validated.query,
  );

  return res.json(
    new ApiResponse(
      200,

      result,

      "ATS comparison completed.",
    ),
  );
}

export async function removeAnalysis(req, res) {
  await deleteATSAnalysis(
    req.user._id,

    req.validated.params.id,
  );

  return res.status(204).end();
}

export function analyzeExternalATS(req, res) {
  return res.json(
    new ApiResponse(
      200,
      analyzeExternalDocument(req.validated.body),
      "PDF text analysis completed.",
    ),
  );
}
