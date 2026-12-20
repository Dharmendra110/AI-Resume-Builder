import test from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
import { createElement, useLayoutEffect, act } from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { resumeApi } from "../src/features/resumes/resumeApi.js";
import editorReducer, { editorOpened, editorPatched } from "../src/features/editor/resumeEditorSlice.js";
import { EditorScopeContext } from "../src/features/editor/editorScopeContext.js";
import { createDefaultResume } from "../src/constants/defaultResume.js";
import { normalizeResume } from "../src/utils/normalizeResume.js";
import { setExpectedAccount } from "../src/services/authSession.js";
import useResumeSync from "../src/hooks/useResumeSync.js";
import useAITask from "../src/hooks/useAITask.js";
import useAIImprovement from "../src/hooks/useAIImprovement.js";

function deferred() {
  let resolve;
  const promise = new Promise((yes) => { resolve = yes; });
  return { promise, resolve };
}
const response = (data) => new Response(JSON.stringify({ success: true, data }), {
  status: 200, headers: { "Content-Type": "application/json" },
});

function setup(t, fetcher) {
  const dom = new JSDOM("<div id='root'></div>", { url: "http://localhost:4173" });
  const globals = {
    window: dom.window, document: dom.window.document, Event: dom.window.Event,
    IS_REACT_ACT_ENVIRONMENT: true, fetch: fetcher,
  };
  const old = Object.fromEntries(Object.keys(globals).map((key) => [key, globalThis[key]]));
  Object.assign(globalThis, globals);
  setExpectedAccount("account-a");
  const root = createRoot(dom.window.document.querySelector("#root"));
  t.after(async () => {
    await act(async () => root.unmount());
    setExpectedAccount(null);
    Object.assign(globalThis, old);
    dom.window.close();
  });
  return root;
}

function capture(hook, render) {
  let value;
  function Probe() {
    const current = hook();
    useLayoutEffect(() => { value = current; }, [current]);
    return null;
  }
  return { element: render(createElement(Probe)), get: () => value };
}

test("actual Redux autosave hook reads latest edit synchronously, PATCHes partial payload and marks Redux clean", async (t) => {
  const initial = { ...createDefaultResume(), title: "Initial", revision: 3 };
  const requests = [];
  const root = setup(t, async (_url, options) => {
    requests.push({ data: JSON.parse(options.body), headers: options.headers });
    return response({ ...initial, ...JSON.parse(options.body), revision: 4 });
  });
  const store = configureStore({
    reducer: {
      auth: (state = { status: "authenticated", user: { id: "account-a" } }) => state,
      sessionScope: (state = { accountId: "account-a", epoch: 1 }) => state,
      resumeEditor: editorReducer,
      [resumeApi.reducerPath]: resumeApi.reducer,
    },
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(resumeApi.middleware),
  });
  store.dispatch(editorOpened({
    editorId: "editor", resume: normalizeResume(initial), persistence: "cloud",
    ownerId: "account-a", epoch: 1,
  }));
  const probe = capture(
    () => useResumeSync({ initialRemoteResume: initial }),
    (child) => createElement(Provider, { store },
      createElement(EditorScopeContext.Provider, { value: { editorId: "editor", persistence: "cloud" } }, child)),
  );
  await act(async () => root.render(probe.element));
  await act(async () => {
    store.dispatch(editorPatched({ editorId: "editor", changes: { title: "Last title" } }));
    assert.equal(await probe.get().saveNow(), true);
  });
  assert.equal(requests.length, 1);
  assert.deepEqual(requests[0].data, { title: "Last title", revision: 3 });
  assert.equal(requests[0].headers.get("X-Expected-Account"), "account-a");
  const entry = store.getState().resumeEditor.editors.editor;
  assert.equal(entry.savedVersion, entry.editVersion);
  assert.equal(probe.get().status, "saved");
  assert.equal(probe.get().revision, 4);
  store.dispatch(resumeApi.util.resetApiState());
});

test("AI Task duplicates are suppressed and superseded responses are ignored", async (t) => {
  const pending = [];
  const root = setup(t, (_url, options) => {
    const gate = deferred();
    pending.push({ gate, signal: options.signal, account: options.headers.get("X-Expected-Account") });
    return gate.promise;
  });
  const probe = capture(useAITask, (child) => child);
  await act(async () => root.render(probe.element));
  let old, latest;
  await act(async () => {
    old = probe.get().run({ task: "analyze_job", jobDescription: "First" });
    assert.equal(await probe.get().run({ task: "analyze_job", jobDescription: "First" }), null);
    latest = probe.get().run({ task: "analyze_job", jobDescription: "Second" });
  });
  assert.equal(pending.length, 2);
  assert.equal(pending[0].signal.aborted, true);
  assert.equal(pending[1].account, "account-a");
  await act(async () => {
    pending[1].gate.resolve(response({ marker: "new" }));
    await latest;
    pending[0].gate.resolve(response({ marker: "old" }));
    assert.equal(await old, null);
  });
  assert.deepEqual(probe.get().result, { marker: "new" });
  setExpectedAccount("account-b");
  assert.equal(await probe.get().retry(), null);
  assert.equal(pending.length, 2);
});

test("AI improvement duplicate is ignored and explicit cancellation suppresses late response", async (t) => {
  const gate = deferred();
  let requests = 0, signal;
  const root = setup(t, (_url, options) => {
    requests++;
    signal = options.signal;
    return gate.promise;
  });
  const probe = capture(useAIImprovement, (child) => child);
  await act(async () => root.render(probe.element));
  let first;
  const payload = { section: "summary", text: "Experienced candidate" };
  await act(async () => {
    first = probe.get().generate(payload);
    assert.equal(await probe.get().generate({ ...payload }), null);
  });
  assert.equal(requests, 1);
  await act(async () => probe.get().cancel());
  assert.equal(signal.aborted, true);
  await act(async () => {
    gate.resolve(response({ text: "Late response" }));
    assert.equal(await first, null);
  });
  assert.equal(probe.get().status, "cancelled");
});
