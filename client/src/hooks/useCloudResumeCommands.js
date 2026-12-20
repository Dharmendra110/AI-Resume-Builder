import { useMemo } from "react";
import { useSelector, useStore } from "react-redux";
import { getExpectedAccount } from "../services/authSession.js";
import { resumeApi } from "../features/resumes/resumeApi.js";
import {
  selectResumeAccountId,
  selectResumeEpoch,
  isCurrentResumeScope,
  resumeScopeError,
} from "../features/resumes/resumeScope.js";
import { toResumeError } from "../features/resumes/resumeCache.js";

// Imperative commands for existing editor, template and migration flows.
// No mutation result subscription: autosave must not cause additional
// editor rerenders merely because RTK's mutation status changes.
export default function useCloudResumeCommands() {
  const store = useStore();
  const accountId = useSelector(selectResumeAccountId);
  const epoch = useSelector(selectResumeEpoch);

  return useMemo(() => {
    const scope = { accountId, epoch };

    function assertScope(expectedAccountId) {
      if (
        (expectedAccountId && expectedAccountId !== scope.accountId) ||
        !isCurrentResumeScope(store.getState(), scope, getExpectedAccount())
      ) {
        throw resumeScopeError();
      }
    }

    async function execute(
      name,
      arg,
      options = {},
      query = false,
      allowReadRetry = true,
    ) {
      assertScope(options.expectedAccountId);
      options.signal?.throwIfAborted();

      const request = store.dispatch(
        resumeApi.endpoints[name].initiate(
          { ...arg, scope },
          query ? { subscribe: false, forceRefetch: true } : { track: false },
        ),
      );

      const abort = () => request.abort();
      options.signal?.addEventListener("abort", abort, { once: true });

      // Handle a signal that changed before the listener was attached.
      if (options.signal?.aborted) abort();

      try {
        const data = await request.unwrap();

        options.signal?.throwIfAborted();
        assertScope(options.expectedAccountId);

        return data;
      } catch (error) {
        options.signal?.throwIfAborted();
        assertScope(options.expectedAccountId);

        // StrictMode can abort an earlier identical detail request just
        // before a new subscriber joins it. Retry only the live GET once.
        if (
          query &&
          allowReadRetry &&
          (error?.name === "AbortError" || error?.data?.code === "ABORTED")
        ) {
          return execute(name, arg, options, true, false);
        }

        throw toResumeError(error);
      } finally {
        options.signal?.removeEventListener("abort", abort);
      }
    }

    return {
      getCloudResume: (id, options) =>
        execute("getCloudResume", { id }, options, true),

      createCloudResume: (resume, options) =>
        execute("createCloudResume", { resume }, options),

      updateCloudResume: (id, resume, revision, options) =>
        execute("updateCloudResume", { id, resume, revision }, options),

      deleteCloudResume: (id, revision, options) =>
        execute("deleteCloudResume", { id, revision }, options),

      duplicateCloudResume: (id, title, options) =>
        execute("duplicateCloudResume", { id, title }, options),

      favoriteCloudResume: (id, isFavorite, revision, options) =>
        execute("favoriteCloudResume", { id, isFavorite, revision }, options),

      importCloudResumes: (resumes, options) =>
        execute("importCloudResumes", { resumes }, options),
    };
  }, [store, accountId, epoch]);
}
