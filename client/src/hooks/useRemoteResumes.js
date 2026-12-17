import { useState, useEffect, useCallback, useRef } from "react";

import useAuth from "./useAuth.js";

import {
  listResumesAPI,
  createResumeAPI,
  deleteResumeAPI,
  duplicateResumeAPI,
  favoriteResumeAPI,
} from "../services/resumeService.js";

const DEFAULT_QUERY = {
  page: 1,
  limit: 12,
  search: "",
  type: "all",
  favorite: "all",
  sort: "recent",
};

const useRemoteResumes = () => {
  const { user } = useAuth();
  const mutationRef = useRef(false);
  const userId = user?.id;

  const [query, setQuery] = useState(DEFAULT_QUERY);

  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [reloadKey, setReloadKey] = useState(0);

  const [result, setResult] = useState({
    owner: null,
    resumes: [],
    meta: null,
  });

  const [loading, setLoading] = useState(true);

  const [mutating, setMutating] = useState(false);

  const [error, setError] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(query.search);
    }, 350);

    return () => clearTimeout(timer);
  }, [query.search]);

  const { page, limit, type, favorite, sort } = query;

  useEffect(() => {
    if (!userId) {
      return;
    }

    const controller = new AbortController();

    let active = true;

    async function load() {
      setLoading(true);
      setError("");

      try {
        const data = await listResumesAPI(
          {
            page,
            limit,
            search: debouncedSearch,
            type,
            favorite,
            sort,
          },
          {
            signal: controller.signal,
            expectedAccountId: userId,
          },
        );

        if (!active) return;

        setResult({
          owner: userId,
          ...data,
        });
      } catch (err) {
        if (active && err.name !== "AbortError") {
          setError(err.message);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      active = false;
      controller.abort();
    };
  }, [userId, page, limit, type, favorite, sort, debouncedSearch, reloadKey]);

  const reload = useCallback(() => {
    setReloadKey((value) => value + 1);
  }, []);

  function changeFilter(key, value) {
    setQuery((previous) => ({
      ...previous,
      [key]: value,

      ...(key !== "page" && {
        page: 1,
      }),
    }));
  }

  async function mutate(action) {
    if (mutationRef.current) {
      throw new Error("Another resume operation is already running.");
    }

    mutationRef.current = true;

    setMutating(true);
    setError("");

    try {
      const data = await action();

      reload();

      return data;
    } catch (err) {
      setError(err.message || "Resume operation failed.");

      throw err;
    } finally {
      mutationRef.current = false;

      setMutating(false);
    }
  }

  return {
    query,

    resumes: result.owner === userId ? result.resumes : [],

    meta: result.owner === userId ? result.meta : null,

    loading: loading || (!error && result.owner !== userId),

    mutating,
    error,

    changeFilter,
    reload,

    create: (resume) =>
      mutate(() =>
        createResumeAPI(resume, {
          expectedAccountId: userId,
        }),
      ),

    remove: (resume) =>
      mutate(() =>
        deleteResumeAPI(resume.id, resume.revision, {
          expectedAccountId: userId,
        }),
      ),

    duplicate: (resume) =>
      mutate(() =>
        duplicateResumeAPI(resume.id, undefined, {
          expectedAccountId: userId,
        }),
      ),

    favorite: (resume) =>
      mutate(() =>
        favoriteResumeAPI(resume.id, !resume.isFavorite, resume.revision, {
          expectedAccountId: userId,
        }),
      ),
  };
};

export default useRemoteResumes;
