import {
  apiPost,
} from "./api.js";

import {
  ENDPOINTS,
} from "./endpoint.js";

import {
  getResumePayload,
} from "./resumeService.js";

export async function runAITaskAPI(
  {
    task,
    resume,
    resumeId,
    ...options
  },

  requestOptions = {}
) {
  const payload = {
    task,
    ...options,
  };

  if (task !== "analyze_job") {
    payload.resumeId =
      resumeId ?? resume?.id;
  }

  if (
    resume &&
    task !== "analyze_job" &&
    task !== "improve_text"
  ) {
    payload.resume = {
      ...getResumePayload(resume),

      id: resume.id,
    };
  }

  const response =
    await apiPost(
      ENDPOINTS.AI_TASKS,

      payload,

      requestOptions
    );

  return {
    data: response.data,

    meta:
      response.meta ?? {},
  };
}