const configuredBase = import.meta.env?.VITE_API_URL;

const defaultBase = import.meta.env?.PROD ? "/" : "http://localhost:8138";

export const BASE_URL = (configuredBase ?? defaultBase).replace(/\/+$/, "");

export const API_BASE_URL = `${BASE_URL}/api/v1`;
const API = API_BASE_URL;

export const ENDPOINTS = Object.freeze({
  // Health

  HEALTH: `${API}/health`,

  READY: `${API}/ready`,

  // Authentication

  REGISTER: `${API}/auth/register`,

  LOGIN: `${API}/auth/login`,

  REFRESH: `${API}/auth/refresh`,

  LOGOUT: `${API}/auth/logout`,

  ME: `${API}/auth/me`,

  PROFILE: `${API}/auth/profile`,

  TEMPLATES: `${API}/templates`,
  // Resume APIs

  RESUMES: `${API}/resumes`,

  RESUME_BY_ID: (id) => `${API}/resumes/${encodeURIComponent(id)}`,

  DUPLICATE_RESUME: (id) =>
    `${API}/resumes/${encodeURIComponent(id)}/duplicate`,

  FAVORITE_RESUME: (id) => `${API}/resumes/${encodeURIComponent(id)}/favorite`,

  IMPORT_RESUMES: `${API}/resumes/import`,

  // AI APIs

  ANALYZE: `${API}/ai/analyze`,

  IMPROVE_TEXT: `${API}/ai/improve-text`,

  AI_TASKS: `${API}/ai/tasks`,

  AI_PROVIDERS: `${API}/ai/providers`,

  AI_QUOTA: `${API}/ai/quota`,

  AI_HEALTH: `${API}/ai/health`,

  TEST_AI: `${API}/ai/test`,

  LIST_MODELS: `${API}/ai/models`,

  // ATS APIs

  ATS_ANALYZE_DOCUMENT: `${API}/ats/analyze-document`,

  ATS_ANALYZE: `${API}/ats/analyze`,

  ATS_HISTORY: `${API}/ats/history`,

  ATS_COMPARE: `${API}/ats/compare`,

  ATS_BY_ID: (id) => `${API}/ats/${encodeURIComponent(id)}`,
});
