import test from "node:test";
import assert from "node:assert/strict";
import { createReadinessProbe } from "../src/performance/readinessProbe.js";
import { createDiscoveryCache } from "../src/services/ai/core/discoveryCache.js";
import { getAttemptBudget } from "../src/services/ai/core/attemptBudget.js";
import { recordAIAttempt, getAIAttemptMetrics } from "../src/performance/aiMetrics.js";
import { noStore } from "../src/middlewares/noStore.js";

test("readiness coalesces probes and expires successful and failed results", async () => {
  let clock = 0;
  let calls = 0;
  let healthy = true;
  const ready = createReadinessProbe(async () => { calls++; return healthy; }, { now: () => clock });
  assert.deepEqual(await Promise.all([ready(), ready(), ready()]), [true, true, true]);
  assert.equal(calls, 1);
  assert.equal(await ready(), true);
  clock += 1001; healthy = false;
  assert.equal(await ready(), false);
  assert.equal(calls, 2);
  clock += 251; healthy = true;
  assert.equal(await ready(), true);
  assert.equal(calls, 3);
});

test("discovery is single-flight, returns isolated copies and expires", async () => {
  let clock = 0;
  let calls = 0;
  const provider = { async listModels() { calls++; return ["g1", "g1", "g2"]; } };
  const list = createDiscoveryCache({ ttlMs: 100, timeoutMs: 1000, now: () => clock });
  const [a, b] = await Promise.all([list(provider), list(provider)]);
  assert.deepEqual(a, ["g1", "g2"]);
  a.push("mutated");
  assert.deepEqual(b, ["g1", "g2"]);
  assert.deepEqual(await list(provider), b);
  assert.equal(calls, 1);
  clock = 101;
  await list(provider);
  assert.equal(calls, 2);
});

test("one caller cancellation does not abort another discovery caller", async () => {
  let finish;
  let upstream;
  const provider = { listModels({ signal }) {
    upstream = signal;
    return new Promise((resolve) => { finish = resolve; });
  } };
  const list = createDiscoveryCache({ ttlMs: 1000, timeoutMs: 1000 });
  const controller = new AbortController();
  const first = list(provider, controller.signal);
  const second = list(provider);
  await new Promise((resolve) => setImmediate(resolve));
  controller.abort();
  await assert.rejects(first, { name: "AbortError" });
  assert.equal(upstream.aborted, false);
  finish(["g1"]);
  assert.deepEqual(await second, ["g1"]);
});

test("failed discovery is not cached", async () => {
  let calls = 0;
  const provider = { async listModels() { if (++calls === 1) throw Error("offline"); return ["g1"]; } };
  const list = createDiscoveryCache({ ttlMs: 1000, timeoutMs: 1000 });
  await assert.rejects(list(provider), /offline/);
  assert.deepEqual(await list(provider), ["g1"]);
  assert.equal(calls, 2);
});

test("discovery timeout is mapped and a subsequent call can retry", async () => {
  let calls = 0;
  const provider = { async listModels({ signal }) {
    if (++calls === 1) {
      await new Promise((resolve, reject) => {
        const keepAlive = setTimeout(resolve, 1000);
        signal.addEventListener("abort", () => { clearTimeout(keepAlive); reject(signal.reason); }, { once: true });
      });
    }
    return ["g1"];
  } };
  const list = createDiscoveryCache({ ttlMs: 1000, timeoutMs: 20 });
  await assert.rejects(list(provider), { code: "AI_TIMEOUT" });
  assert.deepEqual(await list(provider), ["g1"]);
});

test("attempt budget leaves time for fallback and respects timeout and deadline", () => {
  assert.equal(getAttemptBudget({ remainingMs: 6000, attemptTimeoutMs: 5000, minAttemptMs: 2000, remainingProviders: 1 }), 3900);
  assert.equal(getAttemptBudget({ remainingMs: 1000, attemptTimeoutMs: 5000, minAttemptMs: 2000 }), 0);
  assert.equal(getAttemptBudget({ remainingMs: 30000, attemptTimeoutMs: 5000, minAttemptMs: 2000 }), 5000);
});

test("AI metrics are bounded to supported providers and never store content", () => {
  recordAIAttempt("gemini", "success", 20);
  recordAIAttempt("gemini", "failure", 10);
  recordAIAttempt("arbitrary-user-data", "success", 30);
  const report = getAIAttemptMetrics();
  assert.equal(report.gemini.count, 2);
  assert.equal(report.gemini.averageMs, 15);
  assert.equal(report["arbitrary-user-data"], undefined);
});

test("API no-store applies to browsers and CDNs", () => {
  const headers = {};
  let next = false;
  noStore({}, { setHeader: (name, value) => { headers[name] = value; } }, () => { next = true; });
  assert.deepEqual(headers, {
    "Cache-Control": "no-store",
    "CDN-Cache-Control": "no-store",
    "Vercel-CDN-Cache-Control": "no-store",
  });
  assert.equal(next, true);
});
