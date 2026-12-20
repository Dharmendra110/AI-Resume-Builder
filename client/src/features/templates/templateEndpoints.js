import { listTemplatesAPI } from "../../services/templateService.js";
import { getExpectedAccount } from "../../services/authSession.js";
import { isCurrentResumeScope, resumeScopeError } from "../resumes/resumeScope.js";
import { resumeError } from "../resumes/resumeCache.js";
import { normalizeTemplateCatalog } from "./templateCatalog.js";

export function installTemplateEndpoints(baseApi, {
  list = listTemplatesAPI, getAccount = getExpectedAccount,
} = {}) {
  return baseApi.injectEndpoints({
    endpoints: (builder) => ({
      listTemplates: builder.query({
        keepUnusedDataFor: 300,
        async queryFn({ scope }, api) {
          const checkScope = () => {
            api.signal.throwIfAborted();
            if (!isCurrentResumeScope(api.getState(), scope, getAccount())) throw resumeScopeError();
          };
          try {
            checkScope();
            const data = await list({ signal: api.signal, expectedAccountId: scope.accountId });
            checkScope();
            return { data: normalizeTemplateCatalog(data) };
          } catch (error) {
            return { error: resumeError(error) };
          }
        },
      }),
    }),
    overrideExisting: false,
  });
}
