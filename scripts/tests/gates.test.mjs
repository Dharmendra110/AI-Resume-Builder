import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const runner = (name, args) => spawnSync(process.execPath, [
  fileURLToPath(new URL(`../${name}.mjs`, import.meta.url)), ...args,
], { encoding: "utf8" });

test("API gate accepts healthy report and rejects failed requests and p95 regression", async () => {
  const directory = await mkdtemp(join(tmpdir(), "resume-gate-"));
  try {
    const current = join(directory, "current.json");
    const baseline = join(directory, "baseline.json");
    const report = {
      nodeVersion: process.version, platform: process.platform, arch: process.arch,
      scenarios: ["list", "favorite list", "single", "templates", "autosave"].map((scenario) => ({
        scenario, requests: 60, concurrency: 4, failures: 0,
        p50Ms: 20, p95Ms: 80, p99Ms: 100, requestsPerSecond: 100,
      })),
    };
    await writeFile(baseline, JSON.stringify(report));
    await writeFile(current, JSON.stringify(report));
    assert.equal(runner("performance-gate", [current, baseline]).status, 0);
    report.scenarios[0].p95Ms = 180; report.scenarios[0].p99Ms = 200;
    await writeFile(current, JSON.stringify(report));
    assert.equal(runner("performance-gate", [current, baseline]).status, 1);
    report.scenarios[0].failures = 1;
    await writeFile(current, JSON.stringify(report));
    assert.equal(runner("performance-gate", [current]).status, 1);
  } finally { await rm(directory, { recursive: true, force: true }); }
});

test("Lighthouse median gate tolerates a single outlier but rejects persistent slowdown", async () => {
  const directory = await mkdtemp(join(tmpdir(), "resume-lh-gate-"));
  try {
    const report = (score, tbt) => ({
      finalUrl: "http://127.0.0.1:4173/",
      configSettings: { formFactor: "mobile", throttlingMethod: "simulate" },
      categories: {
        performance: { score }, accessibility: { score: 1 },
        "best-practices": { score: .96 }, seo: { score: .63 },
      },
      audits: {
        "largest-contentful-paint": { numericValue: 3100 },
        "total-blocking-time": { numericValue: tbt },
        "cumulative-layout-shift": { numericValue: .004 },
      },
    });
    for (const [i, row] of [report(.94, 50), report(.74, 850), report(.95, 40)].entries()) {
      await writeFile(join(directory, `${i}.report.json`), JSON.stringify(row));
    }
    assert.equal(runner("lighthouse-gate", [directory]).status, 0);
    await writeFile(join(directory, "0.report.json"), JSON.stringify(report(.74, 850)));
    assert.equal(runner("lighthouse-gate", [directory]).status, 1);
  } finally { await rm(directory, { recursive: true, force: true }); }
});
