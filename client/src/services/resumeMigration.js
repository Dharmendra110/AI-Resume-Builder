import { normalizeResume } from "../utils/normalizeResume.js";

import { getExpectedAccount } from "./authSession.js";

import { importResumesAPI } from "./resumeService.js";

const LIBRARY_KEY = "ai-resume-builder:library:v1";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function readLocalResumes() {
  try {
    const raw = localStorage.getItem(LIBRARY_KEY);

    if (!raw) return [];

    const library = JSON.parse(raw);

    return Array.isArray(library?.resumes) ? library.resumes : [];
  } catch {
    return [];
  }
}

export function prepareLocalResume(input) {
  const resume = normalizeResume(input);

  if (!UUID_PATTERN.test(resume.id)) {
    throw new Error(
      "This resume has an invalid legacy ID. Normalize its ID before importing.",
    );
  }

  const sections = [
    "education",
    "experience",
    "projects",
    "certifications",
    "achievements",
    "languages",
  ];

  for (const section of sections) {
    resume[section] = resume[section].map((item) => ({
      ...item,

      id: UUID_PATTERN.test(item.id) ? item.id : crypto.randomUUID(),
    }));
  }

  return resume;
}

export async function migrateLocalResumes(
  selectedIds,
  {
    expectedAccountId,
    signal,

    importBatch = importResumesAPI,
  } = {},
) {
  if (!expectedAccountId || getExpectedAccount() !== expectedAccountId) {
    throw new Error("Your account has changed. Review the documents again.");
  }

  const selected = new Set(selectedIds);

  const resumes = readLocalResumes().filter((resume) =>
    selected.has(resume.id),
  );

  const results = [];

  for (const localResume of resumes) {
    signal?.throwIfAborted();

    if (getExpectedAccount() !== expectedAccountId) {
      throw new Error("Import stopped because the active account changed.");
    }

    try {
      const resume = prepareLocalResume(localResume);

      const data = await importBatch(
        [resume],

        {
          expectedAccountId,
          signal,
        },
      );

      results.push(...data.results);
    } catch (error) {
      if (
        signal?.aborted ||
        error.code === "ACCOUNT_CHANGED" ||
        error.statusCode === 401
      ) {
        throw error;
      }

      results.push({
        id: localResume.id,

        status: "failed",

        reason: error.code || error.message,
      });
    }
  }

  return results;
}
