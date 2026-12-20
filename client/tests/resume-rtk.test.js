import test from "node:test";
import assert from "node:assert/strict";
import { configureStore } from "@reduxjs/toolkit";
import { createApi, fakeBaseQuery } from "@reduxjs/toolkit/query";

import { installResumeEndpoints } from "../src/features/resumes/resumeEndpoints.js";
import {
  normalizeResumePage,
  selectPageResumes,
  toResumeError,
} from "../src/features/resumes/resumeCache.js";
import { readResumeScope } from "../src/features/resumes/resumeScope.js";

const A = { accountId: "account-a", epoch: 1 };
const B = { accountId: "account-b", epoch: 2 };
const r1 = { id: "r1", title: "Alpha", revision: 0, isFavorite: false };
const r2 = { id: "r2", title: "Beta", revision: 0, isFavorite: true };
const meta = { page: 1, limit: 12, total: 2, totalPages: 1, hasNextPage: false, hasPreviousPage: false };
const query = { page: 1, limit: 12, search: "", type: "all", favorite: "all", sort: "recent" };
const listArg = (scope = A, filters = {}) => ({ scope, query: { ...query, ...filters } });

function deferred() {
  let resolve;
  let reject;
  const promise = new Promise((yes, no) => { resolve = yes; reject = no; });
  return { promise, resolve, reject };
}

const conflict = () => Object.assign(new Error("Version conflict"), {
  statusCode: 409, code: "VERSION_CONFLICT", errors: [{ field: "revision", message: "Old" }],
});

async function until(check) {
  for (let i = 0; i < 100; i++) {
    if (check()) return;
    await new Promise((resolve) => setTimeout(resolve, 10));
  }
  assert.ok(check(), "Condition not reached");
}

function setup(t, overrides = {}) {
  let expectedAccount = A.accountId;
  const calls = [];
  const records = new Map([[r1.id, { ...r1 }], [r2.id, { ...r2 }]]);
  const base = createApi({ reducerPath: "api", baseQuery: fakeBaseQuery(), endpoints: () => ({}) });

  const services = {
    listResumesAPI: async (filters, options) => {
      calls.push({ kind: "list", filters, options });
      const result = [...records.values()].filter((r) =>
        (filters.favorite !== "true" || r.isFavorite) &&
        (!filters.search || r.title.includes(filters.search)),
      );
      return { resumes: result.map((r) => ({ ...r })), meta: { ...meta, total: result.length } };
    },
    getResumeAPI: async (id, options) => {
      calls.push({ kind: "get", id, options });
      return { ...records.get(id) };
    },
    createResumeAPI: async (resume, options) => {
      calls.push({ kind: "create", resume, options });
      const record = { ...resume, revision: 0 };
      records.set(record.id, record);
      return record;
    },
    updateResumeAPI: async (id, resume, revision, options) => {
      calls.push({ kind: "update", id, resume, revision, options });
      if (records.get(id).revision !== revision) throw conflict();
      const record = { ...records.get(id), ...resume, revision: revision + 1 };
      records.set(id, record);
      return record;
    },
    deleteResumeAPI: async (id, revision, options) => {
      calls.push({ kind: "delete", id, revision, options });
      if (records.get(id).revision !== revision) throw conflict();
      records.delete(id);
      return null;
    },
    duplicateResumeAPI: async (id, title, options) => {
      calls.push({ kind: "duplicate", id, title, options });
      const record = { ...records.get(id), id: "copy", revision: 0, title: title || "Copy", isFavorite: false };
      records.set(record.id, record);
      return record;
    },
    favoriteResumeAPI: async (id, isFavorite, revision, options) => {
      calls.push({ kind: "favorite", id, isFavorite, revision, options });
      if (records.get(id).revision !== revision) throw conflict();
      const record = { ...records.get(id), isFavorite, revision: revision + 1 };
      records.set(id, record);
      return record;
    },
    importResumesAPI: async (resumes, options) => {
      calls.push({ kind: "import", resumes, options });
      return { results: resumes.map((resume) => ({ id: resume.id, status: "imported" })) };
    },
    ...overrides,
  };

  const api = installResumeEndpoints(base, {
    services,
    getAccount: () => expectedAccount,
  });

  const store = configureStore({
    reducer: {
      auth: (state = { status: "authenticated", user: { id: A.accountId } }, action) =>
        action.type === "test/switch" ? {
          status: action.payload.accountId ? "authenticated" : "guest",
          user: action.payload.accountId ? { id: action.payload.accountId } : null,
        } : state,
      sessionScope: (state = A, action) =>
        action.type === "test/switch" ? action.payload : state,
      [api.reducerPath]: api.reducer,
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(api.middleware),
  });

  const switchScope = (scope) => {
    expectedAccount = scope.accountId;
    store.dispatch({ type: "test/switch", payload: scope });
    store.dispatch(api.util.resetApiState());
  };

  const run = (name, arg) => store.dispatch(api.endpoints[name].initiate(arg));
  const cached = (arg = listArg()) =>
    api.endpoints.listCloudResumes.select(arg)(store.getState()).data;

  t.after(() => {
    store.dispatch(api.util.resetApiState());
  });

  return { api, store, calls, records, run, cached, switchScope };
}

test("normalization preserves server order and pagination metadata", () => {
  const page = normalizeResumePage({ resumes: [r2, r1], meta });
  assert.deepEqual(page.ids, ["r2", "r1"]);
  assert.equal(page.entities.r1.title, "Alpha");
  assert.deepEqual(page.meta, meta);
  assert.deepEqual(selectPageResumes(page), [r2, r1]);
});

test("same list arguments share a single request", async (t) => {
  const { run, calls } = setup(t);
  await Promise.all([run("listCloudResumes", listArg()).unwrap(), run("listCloudResumes", listArg()).unwrap()]);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].options.expectedAccountId, A.accountId);
  assert.ok(calls[0].options.signal);
});

test("filters are separate normalized cache entries", async (t) => {
  const { run, cached } = setup(t);
  await run("listCloudResumes", listArg()).unwrap();
  await run("listCloudResumes", listArg(A, { favorite: "true" })).unwrap();
  assert.deepEqual(cached().ids, ["r1", "r2"]);
  assert.deepEqual(cached(listArg(A, { favorite: "true" })).ids, ["r2"]);
});

test("detail query pins account and returns canonical record", async (t) => {
  const { run, calls } = setup(t);
  assert.deepEqual(await run("getCloudResume", { scope: A, id: "r1" }).unwrap(), r1);
  assert.equal(calls[0].options.expectedAccountId, A.accountId);
});

test("create invalidates subscribed lists", async (t) => {
  const { run, cached, calls } = setup(t);
  await run("listCloudResumes", listArg()).unwrap();
  await run("createCloudResume", { scope: A, resume: { id: "r3", title: "Third" } }).unwrap();
  await until(() => cached()?.ids.includes("r3"));
  assert.equal(calls.filter((call) => call.kind === "list").length, 2);
});

test("update sends revision and refreshes canonical list", async (t) => {
  const { run, cached, calls } = setup(t);
  await run("listCloudResumes", listArg()).unwrap();
  const updated = await run("updateCloudResume", { scope: A, id: "r1", resume: { title: "Updated" }, revision: 0 }).unwrap();
  assert.equal(updated.revision, 1);
  await until(() => cached()?.entities.r1.title === "Updated");
  assert.equal(calls.find((call) => call.kind === "update").revision, 0);
});

test("version conflict preserves autosave error contract", async (t) => {
  const { run } = setup(t);
  await assert.rejects(run("updateCloudResume", { scope: A, id: "r1", resume: {}, revision: 99 }).unwrap(), (error) => {
    const mapped = toResumeError(error);
    assert.equal(mapped.code, "VERSION_CONFLICT");
    assert.equal(mapped.statusCode, 409);
    assert.equal(mapped.errors[0].field, "revision");
    return true;
  });
});

test("favorite is optimistic without inventing a server revision", async (t) => {
  const pending = deferred();
  const { run, cached, records } = setup(t, { favoriteResumeAPI: () => pending.promise });
  await run("listCloudResumes", listArg()).unwrap();
  const request = run("favoriteCloudResume", { scope: A, id: "r1", isFavorite: true, revision: 0 });
  assert.equal(cached().entities.r1.isFavorite, true);
  assert.equal(cached().entities.r1.revision, 0);
  const saved = { ...r1, isFavorite: true, revision: 1 };
  records.set("r1", saved);
  pending.resolve(saved);
  await request.unwrap();
  await until(() => cached()?.entities.r1.revision === 1);
});

test("failed favorite restores current authoritative cache", async (t) => {
  const pending = deferred();
  const { run, cached } = setup(t, { favoriteResumeAPI: () => pending.promise });
  await run("listCloudResumes", listArg()).unwrap();
  const request = run("favoriteCloudResume", { scope: A, id: "r1", isFavorite: true, revision: 0 });
  assert.equal(cached().entities.r1.isFavorite, true);
  pending.reject(conflict());
  await assert.rejects(request.unwrap());
  await until(() => cached()?.entities.r1.isFavorite === false);
});

test("delete optimistically removes a row and rolls back failure", async (t) => {
  const pending = deferred();
  const { run, cached } = setup(t, { deleteResumeAPI: () => pending.promise });
  await run("listCloudResumes", listArg()).unwrap();
  const request = run("deleteCloudResume", { scope: A, id: "r1", revision: 0 });
  assert.deepEqual(cached().ids, ["r2"]);
  assert.equal(cached().meta.total, 2);
  pending.reject(conflict());
  await assert.rejects(request.unwrap());
  await until(() => cached()?.ids.includes("r1"));
});

test("successful delete refreshes totals from server", async (t) => {
  const { run, cached } = setup(t);
  await run("listCloudResumes", listArg()).unwrap();
  await run("deleteCloudResume", { scope: A, id: "r1", revision: 0 }).unwrap();
  await until(() => cached()?.meta.total === 1);
  assert.deepEqual(cached().ids, ["r2"]);
});

test("duplicate invalidates lists and forwards title", async (t) => {
  const { run, cached, calls } = setup(t);
  await run("listCloudResumes", listArg()).unwrap();
  await run("duplicateCloudResume", { scope: A, id: "r1", title: "Copied" }).unwrap();
  await until(() => cached()?.entities.copy?.title === "Copied");
  assert.equal(calls.find((call) => call.kind === "duplicate").title, "Copied");
});

test("import forwards explicit ownership and invalidates cached lists", async (t) => {
  const { run, calls } = setup(t);
  await run("listCloudResumes", listArg()).unwrap();
  const report = await run("importCloudResumes", { scope: A, resumes: [{ id: "local" }] }).unwrap();
  assert.equal(report.results[0].status, "imported");
  assert.equal(calls.find((call) => call.kind === "import").options.expectedAccountId, A.accountId);
  await until(() => calls.filter((call) => call.kind === "list").length === 2);
});

test("guest or stale account request never reaches the API", async (t) => {
  const { run, calls, switchScope, store } = setup(t);
  switchScope({ accountId: null, epoch: 2 });
  assert.equal(readResumeScope(store.getState()), null);
  await assert.rejects(run("listCloudResumes", listArg()).unwrap(), (error) => error.data.code === "ACCOUNT_CHANGED");
  assert.equal(calls.length, 0);
});

test("old account response cannot repopulate cache after scope reset", async (t) => {
  const pending = deferred();
  const { run, cached, switchScope } = setup(t, { listResumesAPI: () => pending.promise });
  const old = run("listCloudResumes", listArg());
  switchScope(B);
  pending.resolve({ resumes: [r1], meta });
  await old;
  assert.equal(cached(), undefined);
});

test("same-account stale epoch is rejected", async (t) => {
  const { run, calls, switchScope } = setup(t);
  switchScope({ accountId: A.accountId, epoch: 3 });
  await assert.rejects(run("getCloudResume", { scope: A, id: "r1" }).unwrap(), (error) => error.data.code === "ACCOUNT_CHANGED");
  assert.equal(calls.length, 0);
});

test("stale optimistic rollback cannot touch new account cache", async (t) => {
  const pending = deferred();
  const { run, cached, switchScope, records } = setup(t, { favoriteResumeAPI: () => pending.promise });
  await run("listCloudResumes", listArg()).unwrap();
  const old = run("favoriteCloudResume", { scope: A, id: "r1", revision: 0, isFavorite: true });
  switchScope(B);
  records.set("r1", { ...r1, title: "Account B record", isFavorite: true });
  await run("listCloudResumes", listArg(B)).unwrap();
  pending.reject(conflict());
  await old;
  assert.equal(cached(), undefined);
  assert.equal(cached(listArg(B)).entities.r1.title, "Account B record");
  assert.equal(cached(listArg(B)).entities.r1.isFavorite, true);
});
