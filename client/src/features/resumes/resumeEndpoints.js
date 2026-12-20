import * as defaultServices from "../../services/resumeService.js";
import { getExpectedAccount } from "../../services/authSession.js";
import {
  isCurrentResumeScope,
  sameResumeScope,
  resumeScopeError,
} from "./resumeScope.js";
import {
  normalizeResumePage,
  resumeAdapter,
  resumeError,
  recordTag,
  listTag,
} from "./resumeCache.js";

// Injectable for unit and integration tests. Uses the existing secure API
// service rather than creating a second refresh/CSRF/request implementation.
export function installResumeEndpoints(
  baseApi,
  { services = defaultServices, getAccount = getExpectedAccount } = {},
) {
  const isCurrent = (api, scope) =>
    isCurrentResumeScope(api.getState(), scope, getAccount());

  const request =
    (call, transform = (value) => value) =>
    async (arg, api) => {
      try {
        if (!isCurrent(api, arg.scope)) throw resumeScopeError();
        api.signal.throwIfAborted();

        const result = await call(arg, {
          expectedAccountId: arg.scope.accountId,
          signal: api.signal,
        });

        api.signal.throwIfAborted();
        if (!isCurrent(api, arg.scope)) throw resumeScopeError();

        return { data: transform(result) };
      } catch (error) {
        return { error: resumeError(error) };
      }
    };

  const mutationTags = (_result, _error, arg) => [
    listTag(arg.scope),
    ...(arg.id ? [recordTag(arg.scope, arg.id)] : []),
  ];

  // A known validation failure cannot have written the document.
  // Conflicts, network ambiguity and successful writes must still reconcile
  // server-owned list ordering, membership, totals and detail revisions.
  const updateTags = (result, error, arg) => {
    if (
      !result &&
      [400, 422].includes(error?.status) &&
      ["VALIDATION_ERROR", "DATABASE_VALIDATION_ERROR"].includes(
        error?.data?.code,
      )
    )
      return [];
    return mutationTags(result, error, arg);
  };

  // Guarded inverse patches: never undo into another account, a replaced
  // cache entry, or data changed by a newer request/mutation.
  async function optimistic(arg, lifecycle, operation) {
    if (!isCurrent(lifecycle, arg.scope)) return;

    const changes = [];

    const patch = (endpoint, args, recipe) => {
      const select = api.endpoints[endpoint].select(args);
      const before = select(lifecycle.getState());

      if (!before.data) return;

      const result = lifecycle.dispatch(
        api.util.updateQueryData(endpoint, args, recipe),
      );

      if (!result.patches.length) return;

      const after = select(lifecycle.getState());
      changes.push({
        select,
        data: after.data,
        requestId: after.requestId,
        undo: result.undo,
      });
    };

    const cachedArgs = api.util.selectCachedArgsForQuery(
      lifecycle.getState(),
      "listCloudResumes",
    );

    for (const args of cachedArgs) {
      if (!sameResumeScope(args.scope, arg.scope)) continue;

      patch("listCloudResumes", args, (draft) => {
        const record = draft.entities[arg.id];

        // Do not modify a record already saved at a different revision.
        if (!record || record.revision !== arg.revision) return;

        if (operation === "delete") {
          resumeAdapter.removeOne(draft, arg.id);
        } else {
          record.isFavorite = arg.isFavorite;
        }
      });
    }

    if (operation === "favorite") {
      patch("getCloudResume", { scope: arg.scope, id: arg.id }, (draft) => {
        if (draft.revision === arg.revision) {
          draft.isFavorite = arg.isFavorite;
        }
      });
    }

    // Keep pagination metadata and revision server-owned. Invalidation
    // after the request recalculates search membership, totals and sorting.
    try {
      await lifecycle.queryFulfilled;
    } catch (rejection) {
      if (!isCurrent(lifecycle, arg.scope)) return;

      for (const change of changes) {
        const current = change.select(lifecycle.getState());

        if (
          current.data === change.data &&
          current.requestId === change.requestId
        ) {
          change.undo();
        }
      }

      // Endpoint invalidation also runs on normal handled errors.
      // Explicit invalidation covers aborts and unexpected rejections.
      if (
        rejection?.isUnhandledError ||
        rejection?.error?.name === "AbortError"
      ) {
        lifecycle.dispatch(
          api.util.invalidateTags(mutationTags(null, null, arg)),
        );
      }
    }
  }

  async function reconcileAborted(arg, lifecycle, tags = mutationTags) {
    try {
      await lifecycle.queryFulfilled;
    } catch (rejection) {
      if (
        isCurrent(lifecycle, arg.scope) &&
        (rejection?.isUnhandledError || rejection?.error?.name === "AbortError")
      ) {
        lifecycle.dispatch(api.util.invalidateTags(tags(null, null, arg)));
      }
    }
  }

  const importTags = (_result, _error, { scope, resumes }) => [
    listTag(scope),
    ...resumes.map((resume) => recordTag(scope, resume.id)),
  ];

  const api = baseApi
    .enhanceEndpoints({
      addTagTypes: ["CloudResumeList", "CloudResume"],
    })
    .injectEndpoints({
      endpoints: (build) => ({
        listCloudResumes: build.query({
          queryFn: request(
            ({ query }, options) => services.listResumesAPI(query, options),
            normalizeResumePage,
          ),
          keepUnusedDataFor: 60,
          providesTags: (result, _error, { scope }) => [
            listTag(scope),
            ...(result?.ids ?? []).map((id) => recordTag(scope, id)),
          ],
        }),

        getCloudResume: build.query({
          queryFn: request(({ id }, options) =>
            services.getResumeAPI(id, options),
          ),
          keepUnusedDataFor: 30,
          providesTags: (_result, _error, { scope, id }) => [
            recordTag(scope, id),
          ],
        }),

        createCloudResume: build.mutation({
          queryFn: request(({ resume }, options) =>
            services.createResumeAPI(resume, options),
          ),
          onQueryStarted: (arg, lifecycle) => reconcileAborted(arg, lifecycle),
          invalidatesTags: mutationTags,
        }),

        updateCloudResume: build.mutation({
          queryFn: request(({ id, resume, revision }, options) =>
            services.updateResumeAPI(id, resume, revision, options),
          ),
          onQueryStarted: (arg, lifecycle) => reconcileAborted(arg, lifecycle),
          invalidatesTags: updateTags,
        }),

        deleteCloudResume: build.mutation({
          queryFn: request(({ id, revision }, options) =>
            services.deleteResumeAPI(id, revision, options),
          ),
          onQueryStarted: (arg, lifecycle) =>
            optimistic(arg, lifecycle, "delete"),
          invalidatesTags: mutationTags,
        }),

        duplicateCloudResume: build.mutation({
          queryFn: request(({ id, title }, options) =>
            services.duplicateResumeAPI(id, title, options),
          ),
          onQueryStarted: (arg, lifecycle) => reconcileAborted(arg, lifecycle),
          invalidatesTags: mutationTags,
        }),

        favoriteCloudResume: build.mutation({
          queryFn: request(({ id, isFavorite, revision }, options) =>
            services.favoriteResumeAPI(id, isFavorite, revision, options),
          ),
          onQueryStarted: (arg, lifecycle) =>
            optimistic(arg, lifecycle, "favorite"),
          invalidatesTags: mutationTags,
        }),

        importCloudResumes: build.mutation({
          queryFn: request(({ resumes }, options) =>
            services.importResumesAPI(resumes, options),
          ),
          onQueryStarted: (arg, lifecycle) =>
            reconcileAborted(arg, lifecycle, importTags),
          invalidatesTags: importTags,
        }),
      }),
      overrideExisting: false,
    });

  return api;
}
