import test from "node:test";

import assert from "node:assert/strict";

import {
  percentile,
  summarizeMetrics,
  measureSync,
  measureAsync,
  getPerformanceReport,
  resetPerformanceMetrics,
} from "../src/performance/performanceMonitor.js";

// ==========================================
// PERCENTILE
// ==========================================

test("empty percentile returns zero", () => {
  assert.equal(percentile([], 95), 0);
});

test("p95 is calculated correctly", () => {
  const values = Array.from(
    { length: 100 },

    (_, index) => index + 1,
  );

  assert.equal(percentile(values, 95), 95);
});

test("percentile does not mutate input", () => {
  const values = [30, 10, 20];

  percentile(values, 95);

  assert.deepEqual(values, [30, 10, 20]);
});

// ==========================================
// SUMMARY
// ==========================================

test("metrics are grouped by name", () => {
  const result = summarizeMetrics([
    {
      name: "pagination:dom",
      duration: 10,
    },

    {
      name: "pagination:dom",
      duration: 30,
    },

    {
      name: "autosave:serialize",
      duration: 5,
    },
  ]);

  const pagination = result.find((item) => item.metric === "pagination:dom");

  assert.equal(pagination.count, 2);

  assert.equal(pagination.totalMs, 40);

  assert.equal(pagination.averageMs, 20);

  assert.equal(pagination.maxMs, 30);
});

test("empty metrics return empty summary", () => {
  assert.deepEqual(summarizeMetrics([]), []);
});

// ==========================================
// MEASUREMENT WRAPPERS
// ==========================================

test("synchronous measurement preserves return value", () => {
  const result = measureSync(
    "test:sync",

    () => 42,
  );

  assert.equal(result, 42);
});

test("synchronous measurement preserves errors", () => {
  assert.throws(
    () =>
      measureSync(
        "test:error",

        () => {
          throw new Error("Expected error");
        },
      ),

    /Expected error/,
  );
});

test("asynchronous measurement preserves return value", async () => {
  const result = await measureAsync(
    "test:async",

    async () => "success",
  );

  assert.equal(result, "success");
});

test("asynchronous measurement preserves rejection", async () => {
  await assert.rejects(
    measureAsync(
      "test:async-error",

      async () => {
        throw new Error("Request failed");
      },
    ),

    /Request failed/,
  );
});

// ==========================================
// RESET
// ==========================================

test("performance reset clears all samples", () => {
  resetPerformanceMetrics();

  const report = getPerformanceReport();

  assert.equal(report.sampleCount, 0);

  assert.equal(report.droppedSamples, 0);

  assert.deepEqual(report.summary, []);
});
