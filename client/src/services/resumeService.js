import { apiGet, apiPost, apiPatch, apiDelete } from "./api.js";

import { ENDPOINTS } from "./endpoint.js";

export const EDITABLE_FIELDS = [
  "title",
  "resumeType",
  "personalInfo",
  "summary",
  "education",
  "experience",
  "projects",
  "skills",
  "certifications",
  "achievements",
  "languages",
  "template",
  "customization",
  "sectionOrder",
  "hiddenSections",
  "isFavorite",
];

export function getResumePayload(resume) {
  const payload = {};

  for (const field of EDITABLE_FIELDS) {
    if (resume[field] !== undefined) {
      payload[field] = structuredClone(resume[field]);
    }
  }

  if (payload.personalInfo) {
    for (const field of ["githubUrl", "linkedinUrl", "portfolioUrl"]) {
      if (payload.personalInfo[field] !== undefined) {
        payload.personalInfo[field] = prepareUrl(payload.personalInfo[field]);
      }
    }
  }

  if (payload.projects) {
    for (const project of payload.projects) {
      for (const field of ["githubUrl", "liveUrl"]) {
        if (project[field] !== undefined) {
          project[field] = prepareUrl(project[field]);
        }
      }
    }
  }

  if (payload.certifications) {
    for (const certification of payload.certifications) {
      if (certification.credentialUrl !== undefined) {
        certification.credentialUrl = prepareUrl(certification.credentialUrl);
      }
    }
  }

  return payload;
}
export function getEditorPayload(resume) {
  const payload = getResumePayload(resume);

  delete payload.isFavorite;

  return payload;
}

export async function createResumeAPI(resume, options = {}) {
  const response = await apiPost(
    ENDPOINTS.RESUMES,
    {
      ...getResumePayload(resume),

      ...(resume.id && {
        id: resume.id,
      }),
    },
    options,
  );

  return response.data;
}

export async function listResumesAPI(query = {}, options = {}) {
  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== null && value !== "") {
      params.set(key, String(value));
    }
  }

  const response = await apiGet(`${ENDPOINTS.RESUMES}?${params}`, options);

  return {
    resumes: response.data,
    meta: response.meta,
  };
}

export async function getResumeAPI(id, options = {}) {
  const response = await apiGet(ENDPOINTS.RESUME_BY_ID(id), options);

  return response.data;
}

export async function updateResumeAPI(id, resume, revision, options = {}) {
  const response = await apiPatch(
    ENDPOINTS.RESUME_BY_ID(id),
    {
      ...getResumePayload(resume),
      revision,
    },
    options,
  );

  return response.data;
}

export async function deleteResumeAPI(id, revision, options = {}) {
  return apiDelete(ENDPOINTS.RESUME_BY_ID(id), {
    ...options,
    body: { revision },
  });
}

export async function duplicateResumeAPI(
  id,
  title,
  options = {},
) {
  const response = await apiPost(
    ENDPOINTS.DUPLICATE_RESUME(id),
    title ? { title } : {},
    options,
  );

  return response.data;
}

export async function favoriteResumeAPI(
  id,
  isFavorite,
  revision,
  options = {},
) {
  const response = await apiPatch(
    ENDPOINTS.FAVORITE_RESUME(id),
    {
      isFavorite,
      revision,
    },
    options,
  );

  return response.data;
}

export async function importResumesAPI(resumes, options = {}) {
  const response = await apiPost(
    ENDPOINTS.IMPORT_RESUMES,

    {
      resumes: resumes.map((resume) => ({
        ...getResumePayload(resume),

        id: resume.id,
      })),
    },

    options,
  );

  return response.data;
}

function prepareUrl(value) {
  if (typeof value !== "string") {
    return value;
  }

  const text = value.trim();

  if (!text) return "";

  if (/^[a-z][a-z\d+.-]*:/i.test(text)) {
    return text;
  }

  return `https://${text}`;
}
