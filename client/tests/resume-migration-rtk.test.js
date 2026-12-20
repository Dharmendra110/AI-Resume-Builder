import test from "node:test";
import assert from "node:assert/strict";

import { createDefaultResume } from "../src/constants/defaultResume.js";
import { setExpectedAccount } from "../src/services/authSession.js";
import { migrateLocalResumes } from "../src/services/resumeMigration.js";

function fixture(t, resumes) {
  const key = "ai-resume-builder:library:v1";
  const source = JSON.stringify({ version: 1, resumes });
  const descriptor = Object.getOwnPropertyDescriptor(
    globalThis,
    "localStorage",
  );
  const storage = {
    getItem: (input) => (input === key ? source : null),
    setItem: () => assert.fail("Local source must not be changed"),
    removeItem: () => assert.fail("Local source must not be deleted"),
  };
  Object.defineProperty(globalThis, "localStorage", {
    value: storage,
    configurable: true,
  });
  setExpectedAccount("owner-a");
  t.after(() => {
    setExpectedAccount(null);
    if (descriptor)
      Object.defineProperty(globalThis, "localStorage", descriptor);
    else delete globalThis.localStorage;
  });
}

test("migration uses injected RTK command, only selected resumes, and explicit account", async (t) => {
  const first = createDefaultResume();
  const second = createDefaultResume();
  fixture(t, [first, second]);
  const report = await migrateLocalResumes([second.id], {
    expectedAccountId: "owner-a",
    importBatch: async (resumes, options) => {
      assert.equal(options.expectedAccountId, "owner-a");
      assert.deepEqual(
        resumes.map((item) => item.id),
        [second.id],
      );
      return { results: [{ id: second.id, status: "imported" }] };
    },
  });
  assert.deepEqual(report, [{ id: second.id, status: "imported" }]);
});

test("migration stops on account switch rather than uploading remaining documents", async (t) => {
  const first = createDefaultResume();
  const second = createDefaultResume();
  fixture(t, [first, second]);
  let calls = 0;
  await assert.rejects(
    migrateLocalResumes([first.id, second.id], {
      expectedAccountId: "owner-a",
      importBatch: async () => {
        calls++;
        setExpectedAccount("owner-b");
        return { results: [{ id: first.id, status: "imported" }] };
      },
    }),
    /active account changed/,
  );
  assert.equal(calls, 1);
});

test("migration stops on abort instead of treating it as a per-item failure", async (t) => {
  const resume = createDefaultResume();
  fixture(t, [resume]);
  const controller = new AbortController();
  controller.abort();
  let calls = 0;
  await assert.rejects(
    migrateLocalResumes([resume.id], {
      expectedAccountId: "owner-a",
      signal: controller.signal,
      importBatch: async () => {
        calls++;
      },
    }),
    { name: "AbortError" },
  );
  assert.equal(calls, 0);
});
