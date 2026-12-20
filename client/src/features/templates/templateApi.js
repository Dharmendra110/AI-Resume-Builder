import { baseApi } from "../../services/rtk/baseApi.js";
import { installTemplateEndpoints } from "./templateEndpoints.js";

export const templateApi = installTemplateEndpoints(baseApi);
export const { useListTemplatesQuery } = templateApi;
