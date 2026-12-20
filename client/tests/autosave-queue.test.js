import test from "node:test";
import assert from "node:assert/strict";
import { createResumeSaveQueue, buildEditorPatch } from "../src/features/resumes/resumeSaveQueue.js";
import { openResumeRevisionChannel } from "../src/features/resumes/resumeRevisionChannel.js";
import { getEditorPayload } from "../src/services/resumeService.js";
import { createDefaultResume, createProject } from "../src/constants/defaultResume.js";

function deferred() {
  let resolve, reject;
  const promise = new Promise((yes, no) => { resolve = yes; reject = no; });
  return { promise, resolve, reject };
}
async function microtasks() {
  for (let i = 0; i < 12; i++) await Promise.resolve();
}

function setup(t, overrides = {}) {
  const initialResume = {
    ...createDefaultResume(), title: "Original", summary: "Initial",
    projects: Array.from({ length: 5 }, (_, i) => ({
      ...createProject(), title: `Project ${i}`, description: "Developed reusable software components. ".repeat(20),
    })),
  };
  let resume = initialResume, version = 0, active = true;
  let time = 0, key = 0;
  let serverRevision = 3;
  const timers = new Map(), writes = [], acknowledgements = [], states = [], revisions = [];
  const queue = createResumeSaveQueue({
    initialResume, initialRevision: 3, initialUpdatedAt: null,
    read: () => active ? { resume, version } : null,
    write: async (patch, revision, signal) => {
      writes.push({ patch, revision, signal });
      if (overrides.write) return overrides.write(patch, revision, signal);
      assert.equal(revision, serverRevision);
      return { revision: ++serverRevision, updatedAt: "test-time" };
    },
    acknowledge: (snapshot) => acknowledgements.push(snapshot),
    onState: (state) => states.push(state),
    onRevision: (revision) => revisions.push(revision),
    delay: 900, maxWait: 5000,
    now: () => time,
    setTimer: (fn, delay) => { const id = ++key; timers.set(id, { fn, at: time + delay }); return id; },
    clearTimer: (id) => timers.delete(id),
  });
  queue.observe();
  t.after(queue.stop);

  function edit(changes) {
    resume = { ...resume, ...changes };
    version++;
    queue.observe();
  }

  async function tick(ms) {
    const end = time + ms;
    while (true) {
      const next = [...timers.entries()].sort((a, b) => a[1].at - b[1].at)[0];
      if (!next || next[1].at > end) break;
      time = next[1].at;
      timers.delete(next[0]);
      next[1].fn();
      await microtasks();
    }
    time = end;
    await microtasks();
  }

  return { queue, edit, tick, writes, initialResume, acknowledgements, states, revisions,
    deactivate: () => { active = false; queue.observe(); } };
}

test("untouched editor never writes; repeated unrelated observations are ignored", async (t) => {
  const f = setup(t);
  for (let i = 0; i < 100; i++) f.queue.observe();
  await f.tick(10000);
  assert.equal(await f.queue.flush(), true);
  assert.equal(f.writes.length, 0);
  assert.equal(f.states.length, 0);
});

test("20 rapid edits coalesce to one changed-field PATCH and acknowledge latest snapshot", async (t) => {
  const f = setup(t);
  for (let i = 0; i < 20; i++) {
    f.edit({ title: `Candidate ${i}` });
    await f.tick(20);
  }
  assert.equal(f.writes.length, 0);
  await f.tick(900);
  assert.equal(f.writes.length, 1);
  assert.deepEqual(f.writes[0].patch, { title: "Candidate 19" });
  assert.equal(f.writes[0].revision, 3);
  assert.equal(f.queue.getState().status, "saved");
  assert.equal(f.acknowledgements[0].version, 20);

  const full = { ...getEditorPayload({ ...f.initialResume, title: "Candidate 19" }), revision: 3 };
  const partial = { ...f.writes[0].patch, revision: 3 };
  console.log({
    syntheticFullPatchBytes: Buffer.byteLength(JSON.stringify(full)),
    syntheticPartialPatchBytes: Buffer.byteLength(JSON.stringify(partial)),
  });
});

test("continuous typing cannot postpone save beyond maxWait", async (t) => {
  const f = setup(t);
  for (let i = 0; i < 10; i++) {
    f.edit({ summary: `Change ${i}` });
    await f.tick(500);
  }
  assert.equal(f.writes.length, 1);
  assert.deepEqual(f.writes[0].patch, { summary: "Change 9" });
});

test("reverting to acknowledged content requires no PATCH", async (t) => {
  const f = setup(t);
  f.edit({ title: "Temporary" });
  f.edit({ title: "Original" });
  await f.tick(900);
  assert.equal(f.writes.length, 0);
  assert.equal(f.queue.getState().hasUnsavedChanges, false);
  assert.equal(f.acknowledgements[0].version, 2);
});

test("partial payload excludes favorite and preserves full changed array/objects", () => {
  const initial = createDefaultResume();
  const next = { ...initial, isFavorite: true, personalInfo: { ...initial.personalInfo, fullName: "Candidate" }, skills: { ...initial.skills, technical: ["React"] } };
  assert.deepEqual(buildEditorPatch(getEditorPayload(initial), getEditorPayload(next)), {
    personalInfo: next.personalInfo, skills: next.skills,
  });
});

test("edits during in-flight PATCH use new acknowledged revision and never overlap", async (t) => {
  const gate = deferred();
  let calls = 0;
  const f = setup(t, { write: async (_patch, revision) => ++calls === 1 ? gate.promise : { revision: revision + 1 } });
  f.edit({ title: "First" });
  await f.tick(900);
  assert.equal(f.writes.length, 1);
  f.edit({ summary: "Second" });
  await f.tick(5000);
  assert.equal(f.writes.length, 1);
  gate.resolve({ revision: 4 });
  await microtasks();
  await f.tick(0);
  assert.equal(f.writes.length, 2);
  assert.deepEqual(f.writes.map(({ patch, revision }) => ({ patch, revision })), [
    { patch: { title: "First" }, revision: 3 },
    { patch: { summary: "Second" }, revision: 4 },
  ]);
  assert.equal(f.acknowledgements.length, 1);
  assert.equal(f.acknowledgements[0].version, 2);
});

test("simultaneous saveNow flushes share one mutation", async (t) => {
  const gate = deferred();
  const f = setup(t, { write: () => gate.promise });
  f.edit({ title: "Flush" });
  const a = f.queue.flush(), b = f.queue.flush();
  await microtasks();
  assert.equal(f.writes.length, 1);
  gate.resolve({ revision: 4 });
  assert.deepEqual(await Promise.all([a, b]), [true, true]);
  await f.tick(10000);
  assert.equal(f.writes.length, 1);
});

test("validation failure pauses until content changes", async (t) => {
  let calls = 0;
  const f = setup(t, { write: async () => {
    if (++calls === 1) throw Object.assign(new Error("Invalid"), { statusCode: 400, code: "VALIDATION_ERROR" });
    return { revision: 4 };
  } });
  f.edit({ title: "" });
  await f.tick(900);
  assert.equal(f.queue.getState().status, "error");
  await f.tick(10000);
  assert.equal(f.writes.length, 1);
  f.edit({ title: "Valid" });
  await f.tick(900);
  assert.equal(f.writes.length, 2);
  assert.equal(f.queue.getState().status, "saved");
});

test("ambiguous network error does not auto-retry, even after subsequent edits", async (t) => {
  let calls = 0;
  const f = setup(t, { write: async () => {
    if (++calls === 1) throw Object.assign(new Error("Lost response"), { code: "NETWORK_ERROR" });
    return { revision: 4 };
  } });
  f.edit({ title: "Possibly committed" });
  await f.tick(900);
  f.edit({ title: "Original" });
  await f.tick(20000);
  assert.equal(f.writes.length, 1);
  assert.equal(f.queue.getState().hasUnsavedChanges, true);
  assert.equal(await f.queue.flush(), true);
  assert.equal(f.writes.length, 2);
  assert.equal(f.writes[1].revision, 3);
  assert.equal(f.writes[1].patch.title, "Original");
  assert.ok(f.writes[1].patch.projects);
});

test("version conflict is terminal until reload and never retries with a guessed revision", async (t) => {
  const f = setup(t, { write: async () => { throw Object.assign(new Error("Conflict"), { code: "VERSION_CONFLICT", statusCode: 409 }); } });
  f.edit({ title: "Local edit" });
  await f.tick(900);
  f.edit({ title: "Another local edit" });
  assert.equal(await f.queue.flush(), false);
  await f.tick(5000);
  assert.equal(f.queue.getState().status, "conflict");
  assert.equal(f.writes.length, 1);
});

test("other-tab revision blocks stale queued mutation without advancing revision", async (t) => {
  const f = setup(t);
  f.edit({ title: "Local unsaved" });
  f.queue.receiveRevision(4);
  await f.tick(10000);
  assert.equal(f.queue.getState().status, "conflict");
  assert.equal(f.queue.getState().revision, 3);
  assert.equal(f.writes.length, 0);
});

test("other-tab revision during pending request reconciles after acknowledgement", async (t) => {
  const gate = deferred();
  const f = setup(t, { write: () => gate.promise });
  f.edit({ title: "Local" });
  await f.tick(900);
  f.queue.receiveRevision(5);
  gate.resolve({ revision: 4 });
  await microtasks();
  assert.equal(f.queue.getState().status, "conflict");
  assert.equal(f.queue.getState().revision, 4);
  assert.equal(await f.queue.flush(), false);
});

test("scope loss aborts in-flight mutation and ignores late result", async (t) => {
  const gate = deferred();
  const f = setup(t, { write: () => gate.promise });
  f.edit({ title: "Old account" });
  await f.tick(900);
  f.deactivate();
  assert.equal(f.writes[0].signal.aborted, true);
  gate.resolve({ revision: 4 });
  await microtasks();
  assert.equal(f.acknowledgements.length, 0);
  assert.equal(f.revisions.length, 0);
  assert.equal(await f.queue.flush(), false);
});

test("revision channel sends only revision metadata and ignores malformed messages", () => {
  let instance;
  class MockChannel {
    constructor(name) { this.name = name; instance = this; }
    postMessage(data) { this.sent = data; }
    close() { this.closed = true; }
  }
  const seen = [];
  const channel = openResumeRevisionChannel({
    accountId: "a", resumeId: "r", onRevision: (v) => seen.push(v), Channel: MockChannel,
  });
  channel.publish(4);
  assert.deepEqual(instance.sent, { type: "saved", revision: 4 });
  instance.onmessage({ data: { type: "saved", revision: -1 } });
  instance.onmessage({ data: { type: "saved", revision: 6 } });
  assert.deepEqual(seen, [6]);
  channel.close();
  assert.equal(instance.closed, true);
});

test("timeout releases queue, aborts transport and requires explicit revision-checked retry", async (t) => {
  const gate = deferred();
  let calls = 0;
  const f = setup(t, { write: async () => ++calls === 1 ? gate.promise : { revision: 4 } });
  f.edit({ title: "Slow write" });
  await f.tick(900);
  await f.tick(30000);
  assert.equal(f.writes[0].signal.aborted, true);
  assert.equal(f.queue.getState().status, "error");
  assert.match(f.queue.getState().error, /timed out/);
  gate.resolve({ revision: 9 });
  await microtasks();
  assert.equal(f.queue.getState().revision, 3);
  assert.equal(await f.queue.flush(), true);
  assert.equal(f.writes[1].revision, 3);
});

test("validation response for an obsolete snapshot retries latest edit without waiting for another edit", async (t) => {
  const gate = deferred();
  let calls = 0;
  const f = setup(t, { write: async () => ++calls === 1 ? gate.promise : { revision: 4 } });
  f.edit({ title: "" });
  await f.tick(900);
  f.edit({ title: "Already corrected" });
  await f.tick(900);
  gate.reject(Object.assign(new Error("Invalid"), { statusCode: 400, code: "VALIDATION_ERROR" }));
  await microtasks();
  await f.tick(0);
  assert.equal(f.writes.length, 2);
  assert.equal(f.queue.getState().status, "saved");
});
