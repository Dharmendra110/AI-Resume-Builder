import { createApi } from "@reduxjs/toolkit/query/react";

import secureBaseQuery from "./secureBaseQuery.js";

export const baseApi = createApi({
  reducerPath: "api",

  baseQuery: secureBaseQuery,

  tagTypes: [
    "Health",

    "User",

    "Resume",
    "ResumeList",

    "AIProviders",
    "AIQuota",
    "AIHistory",

    "ATSAnalysis",
    "ATSHistory",
  ],

  // Keep unused cached query data
  // for 60 seconds.

  keepUnusedDataFor: 60,

  // Do not automatically refetch
  // on every component mount.

  refetchOnMountOrArgChange: false,

  refetchOnFocus: false,

  refetchOnReconnect: false,

  // Endpoints will be injected
  // by individual feature modules.

  endpoints: () => ({}),
});

export default baseApi;
