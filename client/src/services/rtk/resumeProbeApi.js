import { skipToken } from "@reduxjs/toolkit/query/react";

import { baseApi } from "./baseApi.js";

import { ENDPOINTS } from "../endpoint.js";

import useSessionScope from "../../hooks/useSessionScope.js";

// ==========================================
// PRIVATE RESUME ENDPOINT
// ==========================================

export const resumeProbeApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getResumeProbe: builder.query({
      query: ({ id, scope }) => ({
        url: ENDPOINTS.RESUME_BY_ID(id),

        method: "GET",

        scope,
      }),

      transformResponse: (response) => response.data,

      providesTags: (_result, _error, { id, scope }) => [
        {
          type: "Resume",

          id: `${scope.accountId}:${scope.epoch}:${id}`,
        },
      ],

      keepUnusedDataFor: 60,
    }),
  }),

  overrideExisting: false,
});

// ==========================================
// SAFE COMPONENT HOOK
// ==========================================

export function useAccountResumeProbeQuery(id) {
  const scope = useSessionScope();

  const queryArg =
    scope.accountId && id
      ? {
          id,
          scope,
        }
      : skipToken;

  const result = resumeProbeApi.useGetResumeProbeQuery(queryArg);

  // Use currentData instead of data,
  // because data may refer to the
  // previous query arguments.

  return {
    data: queryArg === skipToken ? undefined : result.currentData,

    isLoading:
      queryArg !== skipToken &&
      (result.isLoading ||
        (result.isFetching && result.currentData === undefined)),

    isFetching: queryArg !== skipToken && result.isFetching,

    isError: queryArg !== skipToken && result.isError,

    error: queryArg === skipToken ? undefined : result.error,
  };
}
