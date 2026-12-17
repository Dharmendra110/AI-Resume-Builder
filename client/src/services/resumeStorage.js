import {
  createDefaultResume,
  createId,
} from "../constants/defaultResume.js";

import {
  normalizeTemplateId,
} from "../constants/templates.js";

import {
  getTemplateDefaults,
} from "../utils/templateUtils.js";

import {
  normalizeResume,
} from "../utils/normalizeResume.js";

import {
  hasResumeContent,
} from "../utils/resumeUtils.js";

import {
  MAX_RESUME_TITLE_LENGTH,
} from "../constants/dashboard.js";

export const RESUME_LIBRARY_KEY =
  "ai-resume-builder:library:v1";

const DRAFT_KEY =
  "ai-resume-builder:draft:v1";

const LEGACY_KEY = "recentResume";

const MIGRATION_KEY =
  "ai-resume-builder:library-migrated:v1";

export const LIBRARY_EVENT =
  "resume-library-change";

// Read JSON from LocalStorage
function readJSON(key) {
  const value = localStorage.getItem(key);

  return value ? JSON.parse(value) : null;
}

// Write JSON into LocalStorage
function writeJSON(key, value) {
  localStorage.setItem(
    key,
    JSON.stringify(value)
  );
}

// Read collection
export function getAllResumes() {
  const stored = readJSON(RESUME_LIBRARY_KEY);

  if (!stored) return [];

  if (!Array.isArray(stored.resumes)) {
    throw new Error("Invalid resume library.");
  }

  return stored.resumes;
}

// Save collection
function saveCollection(resumes) {
  writeJSON(RESUME_LIBRARY_KEY, {
    version: 1,
    resumes,
  });

  window.dispatchEvent(
    new Event(LIBRARY_EVENT)
  );

  return resumes;
}

// Find resume by ID
export function getResumeById(id) {
  return (
    getAllResumes().find(
      (resume) => resume.id === id
    ) ?? null
  );
}

// Create a new resume
export function createResume({
  resumeType = "fresher",
  title,
  template = "classic",
} = {}) {
  const type =
    resumeType === "experienced"
      ? "experienced"
      : "fresher";

  const templateId =
    normalizeTemplateId(template);

  const now = new Date().toISOString();

  const resume = {
    ...createDefaultResume(type),

    title:
      title?.trim().slice(
        0,
        MAX_RESUME_TITLE_LENGTH
      ) ||
      (type === "fresher"
        ? "Fresher Resume"
        : "Professional Resume"),

    template: templateId,

    customization:
      getTemplateDefaults(templateId),

    createdAt: now,
    updatedAt: now,
  };

  const resumes = getAllResumes();

  saveCollection([
    resume,
    ...resumes,
  ]);

  return resume;
}

// Update an existing resume
export function updateResume(id, changes) {
  const resumes = getAllResumes();

  const existing = resumes.find(
    (resume) => resume.id === id
  );

  if (!existing) {
    throw new Error("Resume not found.");
  }

  const updated = {
    ...existing,
    ...changes,

    // Prevent accidental ID changes
    id: existing.id,
    createdAt: existing.createdAt,
    updatedAt: new Date().toISOString(),
  };

  saveCollection(
    resumes.map((resume) =>
      resume.id === id
        ? updated
        : resume
    )
  );

  return updated;
}

// Save active editor changes
export function saveResumeSnapshot(resume) {
  if (!resume?.id) return null;

  const existing = getResumeById(resume.id);

  if (!existing) return null;

  const snapshot = { ...resume };

  delete snapshot.createdAt;
  delete snapshot.updatedAt;

  const previous = { ...existing };

  delete previous.createdAt;
  delete previous.updatedAt;

  if (
    JSON.stringify(previous) ===
    JSON.stringify(snapshot)
  ) {
    return existing;
  }

  return updateResume(resume.id, snapshot);
}

// Rename resume
export function renameResume(id, title) {
  const cleanTitle = title?.trim();

  if (!cleanTitle) {
    throw new Error(
      "Resume title is required."
    );
  }

  if (
    cleanTitle.length >
    MAX_RESUME_TITLE_LENGTH
  ) {
    throw new Error(
      "Resume title is too long."
    );
  }

  return updateResume(id, {
    title: cleanTitle,
  });
}

// Duplicate resume
export function duplicateResume(id) {
  const original = getResumeById(id);

  if (!original) {
    throw new Error("Resume not found.");
  }

  const now = new Date().toISOString();

  const copy = {
    ...structuredClone(original),

    id: createId(),

    title:
      `${original.title.slice(0, 73)} (Copy)`,

    createdAt: now,
    updatedAt: now,
  };

  saveCollection([
    copy,
    ...getAllResumes(),
  ]);

  return copy;
}

// Delete resume
export function deleteResume(id) {
  const resumes = getAllResumes();

  const filtered = resumes.filter(
    (resume) => resume.id !== id
  );

  saveCollection(filtered);

  return true;
}

// Migrate Phase 4 single draft
export function migrateLegacyResume(
  activeResume
) {
  if (localStorage.getItem(MIGRATION_KEY)) {
    return;
  }

  const draft = readJSON(DRAFT_KEY);

  const legacy = readJSON(LEGACY_KEY);

  const source =
    draft?.resume ??
    draft?.resumeData ??
    (draft?.personalInfo ? draft : null) ??
    legacy?.resumeData ??
    activeResume;

  if (source && hasResumeContent(source)) {
    const normalized = normalizeResume(
      source,
      {
        resumeType:
          source.resumeType ??
          draft?.resumeType ??
          legacy?.resumeType,
      }
    );

    const resumes = getAllResumes();

    const alreadyExists = resumes.some(
      (resume) =>
        resume.id === normalized.id
    );

    if (!alreadyExists) {
      const now = new Date().toISOString();

      const migrated = {
        ...normalized,
        createdAt: source.createdAt ?? now,
        updatedAt:
          draft?.updatedAt ??
          legacy?.updatedAt ??
          now,
      };

      saveCollection([
        migrated,
        ...resumes,
      ]);
    }
  }

  localStorage.setItem(
    MIGRATION_KEY,
    "true"
  );
}


// Second Version if above show warning

// function getComparableResume(resume) {
//   const copy = { ...resume };

//   delete copy.createdAt;
//   delete copy.updatedAt;

//   return copy;
// }

// export function saveResumeSnapshot(resume) {
//   if (!resume?.id) return null;

//   const existing = getResumeById(resume.id);

//   if (!existing) return null;

//   const snapshot = getComparableResume(resume);

//   const previous = getComparableResume(existing);

//   if (
//     JSON.stringify(previous) ===
//     JSON.stringify(snapshot)
//   ) {
//     return existing;
//   }

//   return updateResume(resume.id, snapshot);
// }