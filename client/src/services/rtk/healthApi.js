import { baseApi } from "./baseApi.js";

import { ENDPOINTS } from "../endpoint.js";

export const healthApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // ==================================
    // API HEALTH
    // ==================================

    getHealth: builder.query({
      query: () => ({
        url: ENDPOINTS.HEALTH,

        method: "GET",

        publicRequest: true,
      }),

      transformResponse: (response) => response.data,

      providesTags: ["Health"],

      keepUnusedDataFor: 30,
    }),

    // ==================================
    // DATABASE READINESS
    // ==================================

    getReadiness: builder.query({
      query: () => ({
        url: ENDPOINTS.READY,

        method: "GET",

        publicRequest: true,
      }),

      transformResponse: (response) => response.data,

      providesTags: ["Health"],

      keepUnusedDataFor: 15,
    }),
  }),

  overrideExisting: false,
});

export const {
  useGetHealthQuery,

  useGetReadinessQuery,
} = healthApi;
