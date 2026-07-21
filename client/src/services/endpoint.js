const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8138";

export const ENDPOINTS = {
  ANALYZE: `${BASE_URL}/analyze`,
  TEST_AI: `${BASE_URL}/test-ai`,
  LIST_MODELS: `${BASE_URL}/list-models`,


  // In Future

  // LOGIN: `${BASE_URL}/login`,
  // REGISTER: `${BASE_URL}/register`,

  // SAVE_RESUME: `${BASE_URL}/resume`,
  // UPDATE_RESUME: `${BASE_URL}/resume/update`,
  // DELETE_RESUME: `${BASE_URL}/resume/delete`,

  // ATS_SCORE: `${BASE_URL}/ats-score`,
  // AI_SUGGESTIONS: `${BASE_URL}/ai-suggestions`,
};


