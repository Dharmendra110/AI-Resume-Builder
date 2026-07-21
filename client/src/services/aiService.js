import { apiGet, apiPost } from "./api";
import { ENDPOINTS } from "./endpoint";

export const generateAIResume = (payload) => {
  return apiPost(ENDPOINTS.ANALYZE, payload);
};

export const testAI = () => {
  return apiGet(ENDPOINTS.TEST_AI);
};

export const getModels = () => {
  return apiGet(ENDPOINTS.LIST_MODELS);
};