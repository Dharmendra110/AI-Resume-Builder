import { apiGet, apiPost, apiDelete } from "./api.js";

import { ENDPOINTS } from "./endpoint.js";

export async function analyzeATSAPI(payload, options = {}) {
  const response = await apiPost(ENDPOINTS.ATS_ANALYZE, payload, options);

  return {
    analysis: response.data,
    meta: response.meta,
  };
}

export async function getATSHistoryAPI(
  { resumeId, page = 1, limit = 10 },

  options = {},
) {
  const params = new URLSearchParams({
    resumeId,
    page: String(page),
    limit: String(limit),
  });

  const response = await apiGet(`${ENDPOINTS.ATS_HISTORY}?${params}`, options);

  return {
    analyses: response.data,
    meta: response.meta,
  };
}

export async function getATSAnalysisAPI(id, options = {}) {
  const response = await apiGet(ENDPOINTS.ATS_BY_ID(id), options);

  return response.data;
}

export async function compareATSAPI(previousId, currentId, options = {}) {
  const params = new URLSearchParams({
    previousId,
    currentId,
  });

  const response = await apiGet(`${ENDPOINTS.ATS_COMPARE}?${params}`, options);

  return response.data;
}

export function deleteATSAnalysisAPI(id) {
  return apiDelete(ENDPOINTS.ATS_BY_ID(id));
}

export async function analyzeExternalDocumentAPI(payload, options = {}) {
  const response = await apiPost(
    ENDPOINTS.ATS_ANALYZE_DOCUMENT,
    payload,
    options,
  );

  return response.data;
}
