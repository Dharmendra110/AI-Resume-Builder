import {
  STORAGE_KEYS,
  getStorage,
  setStorage,
  removeStorage,
} from "./storage.js";

import {
  createDefaultResume,
} from "../constants/defaultResume.js";

import {
  normalizeResume,
} from "./normalizeResume.js";

import {
  hasResumeContent,
  isObject,
} from "./resumeUtils.js";

import {
  toLegacyResume,
} from "./legacyResume.js";

// Export for existing components
export { hasResumeContent };

// Load saved draft
export const loadResumeDraft = () => {
  const saved = getStorage(
    STORAGE_KEYS.RESUME_DRAFT
  );

  // New storage format
  if (isObject(saved?.resume)) {
    return {
      resume: normalizeResume(saved.resume),

      updatedAt: saved.updatedAt || null,
    };
  }

  // Old storage format
  const legacy = getStorage(
    STORAGE_KEYS.LEGACY_RESUME
  );

  if (isObject(legacy?.resumeData)) {
    return {
      resume: normalizeResume(
        legacy.resumeData,
        {
          resumeType: legacy.resumeType,
          template: legacy.template,
        }
      ),

      updatedAt: legacy.updatedAt || null,
    };
  }

  // No saved resume
  return {
    resume: createDefaultResume(),

    updatedAt: null,
  };
};

// Save canonical resume
export const saveResumeDraft = (resume) => {
  const updatedAt = new Date().toISOString();

  const success = setStorage(
    STORAGE_KEYS.RESUME_DRAFT,
    {
      resume,
      updatedAt,
    }
  );

  if (!success) {
    return null;
  }

  return updatedAt;
};

// Remove old storage after successful migration
export const removeLegacyDraft = () => {
  return removeStorage(
    STORAGE_KEYS.LEGACY_RESUME
  );
};

// Clear saved resume
export const clearResumeDraft = () => {
  const newRemoved = removeStorage(
    STORAGE_KEYS.RESUME_DRAFT
  );

  const oldRemoved = removeStorage(
    STORAGE_KEYS.LEGACY_RESUME
  );

  return newRemoved && oldRemoved;
};

// Compatibility for existing dashboard
export const getRecentResume = () => {
  const draft = loadResumeDraft();

  if (!hasResumeContent(draft.resume)) {
    return null;
  }

  return {
    resumeData: toLegacyResume(draft.resume),

    resumeType: draft.resume.resumeType,

    updatedAt: draft.updatedAt,
  };
};

// Format updated date
export const formatUpdatedAt = (isoDate) => {
  if (!isoDate) return "";

  const date = new Date(isoDate);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};