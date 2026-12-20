import { apiGet, apiPost } from "./api.js";

import { ENDPOINTS } from "./endpoint.js";

// Analyze resume

export async function analyzeResumeAPI(payload, options = {}) {
  const response = await apiPost(ENDPOINTS.ANALYZE, payload, options);

  return {
    data: response.data,
    meta: response.meta,
  };
}

// Backward compatibility

export async function generateAIResume(payload, options = {}) {
  const result = await analyzeResumeAPI(payload, options);

  return result.data;
}

// Get available AI providers

export async function getAIProvidersAPI(options = {}) {
  const response = await apiGet(ENDPOINTS.AI_PROVIDERS, options);

  return response.data;
}

// Get daily AI usage quota

export async function getAIQuotaAPI(options = {}) {
  const response = await apiGet(ENDPOINTS.AI_QUOTA, options);

  return response.data;
}

// Admin-only model diagnostics

export async function getModels(options = {}) {
  const response = await apiGet(ENDPOINTS.LIST_MODELS, options);

  return response.data;
}

// AI health diagnostics

export async function testAI(options = {}) {
  const response = await apiGet(ENDPOINTS.AI_HEALTH, options);

  return response.data;
}

// Server health

export async function getServerHealth() {
  const response = await apiGet(ENDPOINTS.HEALTH);

  return response.data;
}
