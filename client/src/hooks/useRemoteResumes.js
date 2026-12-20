import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { useSelector } from "react-redux";
import { skipToken } from "@reduxjs/toolkit/query";

import { useListCloudResumesQuery } from "../features/resumes/resumeApi.js";
import {
  selectResumeAccountId,
  selectResumeEpoch,
} from "../features/resumes/resumeScope.js";
import {
  selectPageResumes,
  toResumeError,
} from "../features/resumes/resumeCache.js";
import useCloudResumeCommands from "./useCloudResumeCommands.js";

const DEFAULT_QUERY = {
  page: 1,
  limit: 12,
  search: "",
  type: "all",
  favorite: "all",
  sort: "recent",
};

export default function useRemoteResumes() {
  const accountId = useSelector(selectResumeAccountId);
  const epoch = useSelector(selectResumeEpoch);
  const commands = useCloudResumeCommands();

  const [query, setQuery] = useState(DEFAULT_QUERY);
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [mutating, setMutating] = useState(false);
  const [actionError, setActionError] = useState("");
  const mutationRef = useRef(false);

  const search = query.search.trim();
  const debouncing = search !== debouncedSearch;

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 350);

    return () => clearTimeout(timer);
  }, [search]);

  // During typing don't request page 1 using the previous search term.
  const scopeReady = Boolean(accountId && Number.isSafeInteger(epoch));
  const args =
    scopeReady && !debouncing
      ? {
          scope: { accountId, epoch },
          query: { ...query, search: debouncedSearch },
        }
      : skipToken;

  const { currentData, isFetching, isError, error, refetch, isUninitialized } =
    useListCloudResumesQuery(args, {
      refetchOnMountOrArgChange: 15,
    });

  const page = args === skipToken ? undefined : currentData;
  const resumes = useMemo(() => selectPageResumes(page), [page]);

  const reload = useCallback(() => {
    setActionError("");

    if (!isUninitialized) return refetch();
  }, [isUninitialized, refetch]);

  const changeFilter = useCallback((key, value) => {
    setActionError("");

    setQuery((previous) => ({
      ...previous,
      [key]: value,
      ...(key !== "page" && { page: 1 }),
    }));
  }, []);

  const mutate = useCallback(async (action) => {
    if (mutationRef.current) {
      throw new Error("Another resume operation is already running.");
    }

    mutationRef.current = true;
    setMutating(true);
    setActionError("");

    try {
      // RTK Query invalidation performs the refresh automatically.
      return await action();
    } catch (error) {
      setActionError(error.message || "Resume operation failed.");

      throw error;
    } finally {
      mutationRef.current = false;
      setMutating(false);
    }
  }, []);

  const create = useCallback(
    (resume) => mutate(() => commands.createCloudResume(resume)),
    [commands, mutate],
  );

  const rename = useCallback(
    (resume, title) =>
      mutate(() =>
        commands.updateCloudResume(resume.id, { title }, resume.revision),
      ),
    [commands, mutate],
  );

  const remove = useCallback(
    (resume) =>
      mutate(() => commands.deleteCloudResume(resume.id, resume.revision)),
    [commands, mutate],
  );

  const duplicate = useCallback(
    (resume) => mutate(() => commands.duplicateCloudResume(resume.id)),
    [commands, mutate],
  );

  const favorite = useCallback(
    (resume) =>
      mutate(() =>
        commands.favoriteCloudResume(
          resume.id,
          !resume.isFavorite,
          resume.revision,
        ),
      ),
    [commands, mutate],
  );

  return {
    query,
    resumes,
    meta: page?.meta ?? null,
    loading: debouncing || (isFetching && !page),
    refreshing: isFetching && Boolean(page),
    mutating,
    error:
      actionError ||
      (!scopeReady
        ? "Account scope is unavailable. Verify your session."
        : isError
          ? toResumeError(error).message
          : ""),
    changeFilter,
    reload,
    create,
    rename,
    remove,
    duplicate,
    favorite,
  };
}
