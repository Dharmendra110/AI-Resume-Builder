import test from "node:test";
import assert from "node:assert/strict";
import { configureStore } from "@reduxjs/toolkit";
import { createApi, fakeBaseQuery } from "@reduxjs/toolkit/query";
import { installResumeEndpoints } from "../src/features/resumes/resumeEndpoints.js";

async function until(check) {
  for (let i = 0; i < 100; i++) {
    if (check()) return;
    await new Promise((resolve) => setTimeout(resolve, 10));
  }
  assert.ok(check(), "Expected cache reconciliation");
}

test("known validation errors skip invalidation; conflicts and successful updates reconcile list and detail", async (t) => {
  const scope = { accountId: "a", epoch: 1 };
  let mode = "validation";
  let record = { id: "resume", title: "Original", revision: 1 };
  let lists = 0, details = 0;
  const api = installResumeEndpoints(createApi({
    reducerPath: "api", baseQuery: fakeBaseQuery(), endpoints: () => ({}),
  }), {
    getAccount: () => "a",
    services: {
      listResumesAPI: async () => { lists++; return { resumes: [record], meta: { total: 1 } }; },
      getResumeAPI: async () => { details++; return record; },
      updateResumeAPI: async (_id, patch) => {
        if (mode === "validation") throw Object.assign(new Error("Invalid"), { statusCode: 400, code: "VALIDATION_ERROR" });
        if (mode === "conflict") throw Object.assign(new Error("Conflict"), { statusCode: 409, code: "VERSION_CONFLICT" });
        record = { ...record, ...patch, revision: record.revision + 1 };
        return record;
      },
    },
  });
  const store = configureStore({
    reducer: {
      auth: (state = { status: "authenticated", user: { id: "a" } }) => state,
      sessionScope: (state = scope) => state,
      [api.reducerPath]: api.reducer,
    },
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(api.middleware),
  });
  t.after(() => store.dispatch(api.util.resetApiState()));
  const listArgs = { scope, query: { page: 1 } };
  const detailArgs = { scope, id: "resume" };
  const update = () => store.dispatch(api.endpoints.updateCloudResume.initiate({
    ...detailArgs, resume: { title: "Updated" }, revision: record.revision,
  })).unwrap();
  await store.dispatch(api.endpoints.listCloudResumes.initiate(listArgs)).unwrap();
  await store.dispatch(api.endpoints.getCloudResume.initiate(detailArgs)).unwrap();

  await assert.rejects(update(), (error) => error.data.code === "VALIDATION_ERROR");
  await new Promise((resolve) => setTimeout(resolve, 30));
  assert.deepEqual([lists, details], [1, 1]);

  mode = "conflict";
  await assert.rejects(update(), (error) => error.data.code === "VERSION_CONFLICT");
  await until(() => lists === 2 && details === 2);

  mode = "success";
  await update();
  await until(() => api.endpoints.getCloudResume.select(detailArgs)(store.getState()).data?.title === "Updated");
  assert.deepEqual([lists, details], [3, 3]);
});
