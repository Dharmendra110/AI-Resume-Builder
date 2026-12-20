import { createEntityAdapter } from "@reduxjs/toolkit";

export const resumeAdapter = createEntityAdapter({
  selectId: (resume) => resume.id,
});

export const resumePageSelectors = resumeAdapter.getSelectors();

export const EMPTY_RESUMES = Object.freeze([]);

export function normalizeResumePage({ resumes, meta }) {
  if (!Array.isArray(resumes) || !meta) {
    throw new Error("Invalid resume list response.");
  }

  return resumeAdapter.setAll(resumeAdapter.getInitialState({ meta }), resumes);
}

export function selectPageResumes(page) {
  return page ? resumePageSelectors.selectAll(page) : EMPTY_RESUMES;
}

export function resumeError(error) {
  const payload = error?.data ?? error;

  return {
    status: error?.status ?? payload?.statusCode ?? 0,

    data: {
      message: payload?.message || error?.message || "Resume operation failed.",

      code:
        payload?.code ||
        error?.code ||
        (error?.name === "AbortError" ? "ABORTED" : "REQUEST_FAILED"),

      errors: Array.isArray(payload?.errors) ? payload.errors : [],

      requestId: payload?.requestId ?? null,
    },
  };
}

export function toResumeError(error) {
  const normalized = resumeError(error);

  return Object.assign(new Error(normalized.data.message), {
    statusCode: typeof normalized.status === "number" ? normalized.status : 0,

    code: normalized.data.code,

    errors: normalized.data.errors,

    requestId: normalized.data.requestId,
  });
}

export const listTag = (scope) => ({
  type: "CloudResumeList",

  id: JSON.stringify([scope.accountId, scope.epoch]),
});

export const recordTag = (scope, id) => ({
  type: "CloudResume",

  id: JSON.stringify([scope.accountId, scope.epoch, id]),
});
