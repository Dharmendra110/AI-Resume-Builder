import {
  apiGet,
  apiPost,
} from "./api.js";

import {
  ENDPOINTS,
} from "./endpoint.js";


// New detailed response contract.

export async function analyzeResumeAPI(
  payload,
  options = {}
) {
  const response = await apiPost(
    ENDPOINTS.ANALYZE,
    payload,
    options
  );

  return {
    data: response.data,
    meta: response.meta,
  };
}


// Preserve existing Phase 14 consumers.

export async function generateAIResume(
  payload,
  options = {}
) {
  const result =
    await analyzeResumeAPI(
      payload,
      options
    );

  return result.data;
}

export async function getAIProvidersAPI(
  options = {}
) {
  const response = await apiGet(
    ENDPOINTS.AI_PROVIDERS,
    options
  );

  return response.data;
}

export async function getAIQuotaAPI(
  options = {}
) {
  const response = await apiGet(
    ENDPOINTS.AI_QUOTA,
    options
  );

  return response.data;
}


// Admin-only diagnostics.

export async function getModels(
  options = {}
) {
  const response = await apiGet(
    ENDPOINTS.LIST_MODELS,
    options
  );

  return response.data;
}

export async function testAI(
  options = {}
) {
  const response = await apiGet(
    ENDPOINTS.AI_HEALTH,
    options
  );

  return response.data;
}

export async function getServerHealth() {
  const response = await apiGet(
    ENDPOINTS.HEALTH
  );

  return response.data;
}