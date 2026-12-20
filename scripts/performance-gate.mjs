import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const names = ["list", "favorite list", "single", "templates", "autosave"];

function validate(report) {
  assert.ok(Array.isArray(report.scenarios));
  assert.equal(report.scenarios.length, names.length);
  for (const name of names) {
    const rows = report.scenarios.filter((row) => row.scenario === name);
    assert.equal(rows.length, 1, `Missing/duplicate scenario: ${name}`);
    const row = rows[0];
    assert.equal(row.requests, 60);
    assert.equal(row.concurrency, 4);
    assert.equal(row.failures, 0, `Failed requests: ${name}`);
    for (const metric of ["p50Ms", "p95Ms", "p99Ms", "requestsPerSecond"]) {
      assert.ok(Number.isFinite(row[metric]) && row[metric] >= 0, `Invalid ${metric}: ${name}`);
    }
    assert.ok(row.p50Ms <= row.p95Ms && row.p95Ms <= row.p99Ms);
    assert.ok(row.p95Ms < 5000, `Severe latency regression: ${name}`); // initial safety ceiling, not SLO
  }
  return report;
}

const [currentPath = "server/performance-results/api.json", baselinePath] = process.argv.slice(2);
const current = validate(JSON.parse(await readFile(currentPath, "utf8")));
if (baselinePath) {
  const baseline = validate(JSON.parse(await readFile(baselinePath, "utf8")));
  for (const key of ["nodeVersion", "platform", "arch"]) assert.equal(current[key], baseline[key], `Incompatible benchmark ${key}`);
  const comparison = current.scenarios.map((row) => {
    const previous = baseline.scenarios.find((r) => r.scenario === row.scenario);
    const allowed = Math.max(previous.p95Ms * 1.3, previous.p95Ms + 50);
    return { scenario: row.scenario, previousP95: previous.p95Ms, currentP95: row.p95Ms, allowedP95: +allowed.toFixed(2), passed: row.p95Ms <= allowed };
  });
  console.table(comparison);
  assert.ok(comparison.every((row) => row.passed), "Relative p95 regression gate failed");
} else {
  console.log("No measured baseline supplied; absolute safety and zero-error gates only.");
}
console.log("API benchmark gate passed.");
