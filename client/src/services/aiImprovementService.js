import { apiPost } from "./api.js";

import { ENDPOINTS } from "./endpoint.js";

export async function improveResumeTextDetailed(
  {
    section,

    text,

    resumeType = "fresher",

    resumeId,

    provider = "auto",
  },

  options = {},
) {
  const response = await apiPost(
    ENDPOINTS.IMPROVE_TEXT,

    {
      section,
      text,
      resumeType,
      provider,

      ...(resumeId && {
        resumeId,
      }),
    },

    options,
  );

  if (typeof response?.data?.text !== "string" || !response.data.text.trim()) {
    throw new Error("Invalid AI improvement response.");
  }

  return {
    text: response.data.text,

    meta: response.meta ?? {},
  };
}

// Backward-compatible function.

export async function improveResumeText(payload, options = {}) {
  const result = await improveResumeTextDetailed(payload, options);

  return result.text;
}
