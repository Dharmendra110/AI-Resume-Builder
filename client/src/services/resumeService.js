
// For Future

import { apiGet, apiPost, apiPut } from "./api";
import { ENDPOINTS } from "./endPoints";

export const saveResume = (resume) => {
  return apiPost(ENDPOINTS.SAVE_RESUME, resume);
};

export const updateResume = (resume) => {
  return apiPut(ENDPOINTS.UPDATE_RESUME, resume);
};

export const deleteResume = (id) => {
  return apiDelete(`${ENDPOINTS.DELETE_RESUME}/${id}`);
};