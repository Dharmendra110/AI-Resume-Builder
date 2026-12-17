import {
  useEffect,
  useRef,
  useState,
  useCallback,
} from "react";

import {
  saveResumeDraft,
  removeLegacyDraft,
} from "../utils/recentResume.js";

const useAutoSave = (
  resume,
  initialUpdatedAt = null,
  delay = 700,
  enabled = true,
) => {
  const [lastSavedResume, setLastSavedResume] =
    useState(null);

  const [failedResume, setFailedResume] =
    useState(null);

  const [lastSavedAt, setLastSavedAt] =
    useState(initialUpdatedAt);

  const timerRef = useRef(null);

  const latestResumeRef = useRef(resume);

  // ==========================================
  // Derive save status
  // ==========================================

  const saveStatus = !enabled
    ? "idle"
    : failedResume === resume
      ? "error"
      : lastSavedResume === resume
        ? "saved"
        : "saving";

  // ==========================================
  // Persist resume in LocalStorage
  // ==========================================

  const persistResume = useCallback(
    (data) => {
      if (!enabled) {
        return false;
      }

      const updatedAt = saveResumeDraft(data);

      if (!updatedAt) {
        return null;
      }

      removeLegacyDraft();

      return updatedAt;
    },
    [enabled],
  );

  // ==========================================
  // Save immediately
  // ==========================================

  const saveNow = useCallback(() => {
    if (!enabled) {
      return false;
    }

    clearTimeout(timerRef.current);

    timerRef.current = null;

    const currentResume = latestResumeRef.current;

    try {
      const updatedAt = persistResume(currentResume);

      if (!updatedAt) {
        setFailedResume(currentResume);

        return false;
      }

      setLastSavedAt(updatedAt);

      setLastSavedResume(currentResume);

      setFailedResume(null);

      return true;
    } catch (error) {
      console.error("Unable to save resume:", error);

      setFailedResume(currentResume);

      return false;
    }
  }, [enabled, persistResume]);

  // ==========================================
  // Debounced autosave
  // ==========================================

  useEffect(() => {
    if (!enabled) return;

    latestResumeRef.current = resume;

    timerRef.current = setTimeout(() => {
      saveNow();
    }, delay);

    return () => {
      clearTimeout(timerRef.current);

      timerRef.current = null;
    };
  }, [resume, delay, saveNow, enabled]);

  // ==========================================
  // Save pending changes when leaving the page
  // ==========================================

  useEffect(() => {
    if (!enabled) return;

    const flushChanges = () => {
      clearTimeout(timerRef.current);

      timerRef.current = null;

      try {
        persistResume(latestResumeRef.current);
      } catch (error) {
        console.error(
          "Unable to flush resume changes:",
          error,
        );
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        saveNow();
      }
    };

    window.addEventListener(
      "pagehide",
      flushChanges,
    );

    document.addEventListener(
      "visibilitychange",
      handleVisibilityChange,
    );

    return () => {
      window.removeEventListener(
        "pagehide",
        flushChanges,
      );

      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange,
      );
    };
  }, [persistResume, saveNow, enabled]);

  // ==========================================
  // Return public API
  // ==========================================

  return {
    saveStatus,

    lastSavedAt: enabled ? lastSavedAt : null,

    saveNow,
  };
};

export default useAutoSave;