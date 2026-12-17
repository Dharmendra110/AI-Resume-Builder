import {
  normalizeTemplateId,
} from "../constants/templates.js";

import {
  updateResumeAPI,
} from "./resumeService.js";

import {
  getTemplatePatch,
} from "../utils/templateUtils.js";

export const PENDING_TEMPLATE_KEY =
  "pending-resume-template";

export function setPendingTemplate(id) {
  const templateId =
    normalizeTemplateId(id);

  sessionStorage.setItem(
    PENDING_TEMPLATE_KEY,
    templateId
  );

  return templateId;
}

export function getPendingTemplate() {
  const stored =
    sessionStorage.getItem(
      PENDING_TEMPLATE_KEY
    );

  return stored
    ? normalizeTemplateId(stored)
    : null;
}

export function clearPendingTemplate() {
  sessionStorage.removeItem(
    PENDING_TEMPLATE_KEY
  );
}

export async function applyTemplateToResume(
  existingResume,
  templateId,
  options = {},
  requestOptions = {}
) {
  if (
    !existingResume?.id ||
    !Number.isInteger(
      existingResume.revision
    )
  ) {
    throw new Error(
      "A saved resume and its revision are required."
    );
  }

  const patch = getTemplatePatch(
    existingResume,
    templateId,
    options
  );

  return updateResumeAPI(
    existingResume.id,

    patch,

    existingResume.revision,

    requestOptions
  );
}

export function getBuilderUrl(resume) {
  const params = new URLSearchParams({
    id: resume.id,

    type: resume.resumeType,
  });

  return `/builderpage?${params}`;
}