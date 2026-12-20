import { baseApi } from "../../services/rtk/baseApi.js";

import { installResumeEndpoints } from "./resumeEndpoints.js";

export const resumeApi = installResumeEndpoints(baseApi);

export const {
  useListCloudResumesQuery,

  useGetCloudResumeQuery,

  useCreateCloudResumeMutation,

  useUpdateCloudResumeMutation,

  useDeleteCloudResumeMutation,

  useDuplicateCloudResumeMutation,

  useFavoriteCloudResumeMutation,

  useImportCloudResumesMutation,
} = resumeApi;
