import { apiGet } from "./api.js";
import { ENDPOINTS } from "./endpoint.js";

export async function listTemplatesAPI(options = {}) {
  const response = await apiGet(ENDPOINTS.TEMPLATES, options);
  return response.data;
}
