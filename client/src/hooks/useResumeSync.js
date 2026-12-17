import {
  useState,
  useEffect,
  useLayoutEffect,
  useRef,
  useCallback,
} from "react";

import {
  getEditorPayload,
  updateResumeAPI,
} from "../services/resumeService.js";

import useAuth from "./useAuth.js";

function serialize(resume) {
  return JSON.stringify(getEditorPayload(resume));
}

const useResumeSync = ({ resume, initialRemoteResume, delay = 900 }) => {
  const { user } = useAuth();

  const ownerId = user?.id;

  // ====================================
  // INITIAL STATE
  // ====================================

  const [savedSnapshot, setSavedSnapshot] = useState(() => serialize(resume));

  const [failedSnapshot, setFailedSnapshot] = useState(null);

  const [status, setStatus] = useState("saved");

  const [error, setError] = useState("");

  const [blocked, setBlocked] = useState(false);

  const [revision, setRevision] = useState(initialRemoteResume.revision);

  const [lastSavedAt, setLastSavedAt] = useState(
    initialRemoteResume.updatedAt ?? null,
  );

  // ====================================
  // MUTABLE OPERATION STATE
  // ====================================

  const latestRef = useRef(resume);

  const savedRef = useRef(savedSnapshot);

  const revisionRef = useRef(initialRemoteResume.revision);

  const resumeIdRef = useRef(initialRemoteResume.id);

  const ownerRef = useRef(ownerId);

  const requestRef = useRef(null);

  const controllerRef = useRef(null);

  const timerRef = useRef(null);

  const mountedRef = useRef(true);

  const blockedRef = useRef(false);

  const currentSnapshot = serialize(resume);

  // Keep the latest committed editor value
  // available for immediate saves.

  useLayoutEffect(() => {
    latestRef.current = resume;
  }, [resume]);

  // ====================================
  // COMPONENT LIFECYCLE
  // ====================================

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;

      clearTimeout(timerRef.current);

      controllerRef.current?.abort();
    };
  }, []);

  // ====================================
  // SAVE ONE SNAPSHOT
  // ====================================

  const runSave = useCallback(async () => {
    if (blockedRef.current || !mountedRef.current) {
      return false;
    }

    // Only one save request at a time.

    if (requestRef.current) {
      return requestRef.current;
    }

    const snapshot = latestRef.current;

    const serialized = serialize(snapshot);

    if (serialized === savedRef.current) {
      return true;
    }

    if (snapshot.id !== resumeIdRef.current || !ownerRef.current) {
      blockedRef.current = true;

      setBlocked(true);
      setStatus("conflict");

      setError("Resume or account identity changed. Reload the editor.");

      return false;
    }

    const controller = new AbortController();

    controllerRef.current = controller;

    setStatus("saving");
    setError("");

    const pending = (async () => {
      try {
        const saved = await updateResumeAPI(
          resumeIdRef.current,

          getEditorPayload(snapshot),

          revisionRef.current,

          {
            signal: controller.signal,

            expectedAccountId: ownerRef.current,
          },
        );

        savedRef.current = serialized;

        revisionRef.current = saved.revision;

        if (!mountedRef.current || controller.signal.aborted) {
          return false;
        }

        setSavedSnapshot(serialized);

        setRevision(saved.revision);

        setLastSavedAt(saved.updatedAt);

        setFailedSnapshot(null);

        setStatus(
          serialize(latestRef.current) === serialized ? "saved" : "unsaved",
        );

        return true;
      } catch (err) {
        if (!mountedRef.current || controller.signal.aborted) {
          return false;
        }

        const conflict =
          err.code === "VERSION_CONFLICT" ||
          err.code === "ACCOUNT_CHANGED" ||
          err.code === "RESUME_NOT_FOUND";

        if (conflict) {
          blockedRef.current = true;

          setBlocked(true);
        }

        setFailedSnapshot(serialized);

        const fieldErrors = Array.isArray(err.errors)
          ? err.errors
              .slice(0, 3)
              .map((item) => `${item.field}: ${item.message}`)
              .join("; ")
          : "";

        setError(
          fieldErrors
            ? `${err.message} ${fieldErrors}`
            : err.message || "Unable to save resume.",
        );

        setStatus(conflict ? "conflict" : "error");

        return false;
      } finally {
        if (controllerRef.current === controller) {
          controllerRef.current = null;

          requestRef.current = null;
        }
      }
    })();

    requestRef.current = pending;

    return pending;
  }, []);

  // ====================================
  // DEBOUNCED AUTOSAVE
  // ====================================

  useEffect(() => {
    clearTimeout(timerRef.current);

    if (
      blocked ||
      status === "saving" ||
      currentSnapshot === savedSnapshot ||
      currentSnapshot === failedSnapshot
    ) {
      return;
    }

    timerRef.current = setTimeout(() => {
      void runSave();
    }, delay);

    return () => {
      clearTimeout(timerRef.current);
    };
  }, [
    currentSnapshot,
    savedSnapshot,
    failedSnapshot,
    blocked,
    status,
    delay,
    runSave,
  ]);

  // ====================================
  // IMMEDIATE SAVE BEFORE NAVIGATION
  // ====================================

  const saveNow = useCallback(async () => {
    clearTimeout(timerRef.current);

    if (blockedRef.current) {
      return false;
    }

    // A bounded flush allows additional
    // edits made during an in-flight save.

    for (let attempt = 0; attempt < 10; attempt++) {
      if (requestRef.current) {
        const success = await requestRef.current;

        if (!success) {
          return false;
        }
      }

      if (serialize(latestRef.current) === savedRef.current) {
        return true;
      }

      const success = await runSave();

      if (!success) {
        return false;
      }
    }

    return serialize(latestRef.current) === savedRef.current;
  }, [runSave]);

  // ====================================
  // UNSAVED CHANGES WARNING
  // ====================================

  const hasUnsavedChanges =
    currentSnapshot !== savedSnapshot || status === "saving";

  useEffect(() => {
    if (!hasUnsavedChanges) return;

    function beforeUnload(event) {
      event.preventDefault();

      event.returnValue = "";
    }

    window.addEventListener("beforeunload", beforeUnload);

    return () => {
      window.removeEventListener("beforeunload", beforeUnload);
    };
  }, [hasUnsavedChanges]);

  return {
    status: hasUnsavedChanges && status === "saved" ? "unsaved" : status,

    error,
    revision,
    lastSavedAt,
    hasUnsavedChanges,

    saveNow,
    retry: saveNow,
  };
};

export default useResumeSync;
