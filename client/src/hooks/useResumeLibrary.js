import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  getAllResumes,
  createResume,
  renameResume,
  duplicateResume,
  deleteResume,
  migrateLegacyResume,
  LIBRARY_EVENT,
  RESUME_LIBRARY_KEY,
} from "../services/resumeStorage.js";

const useResumeLibrary = (activeResume) => {
  const [resumes, setResumes] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const refresh = useCallback(() => {
    try {
      setResumes(getAllResumes());
      setError("");
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const handleStorage = (event) => {
      if (
        event.key === RESUME_LIBRARY_KEY ||
        event.key === null
      ) {
        refresh();
      }
    };

    window.addEventListener(
      LIBRARY_EVENT,
      refresh
    );

    window.addEventListener(
      "storage",
      handleStorage
    );

    try {
      migrateLegacyResume(activeResume);

      refresh();
    } catch (error) {
      setError(error.message);
      setLoading(false);
    }

    return () => {
      window.removeEventListener(
        LIBRARY_EVENT,
        refresh
      );

      window.removeEventListener(
        "storage",
        handleStorage
      );
    };
  }, [refresh, activeResume]);

  const execute = useCallback(
    (operation, ...args) => {
      try {
        setError("");

        const result = operation(...args);

        refresh();

        return result;
      } catch (error) {
        setError(error.message);

        return null;
      }
    },
    [refresh]
  );

  const create = (options) =>
    execute(createResume, options);

  const rename = (id, title) =>
    execute(renameResume, id, title);

  const duplicate = (id) =>
    execute(duplicateResume, id);

  const remove = (id) =>
    execute(deleteResume, id);

  return {
    resumes,
    loading,
    error,

    refresh,
    create,
    rename,
    duplicate,
    remove,
  };
};

export default useResumeLibrary;