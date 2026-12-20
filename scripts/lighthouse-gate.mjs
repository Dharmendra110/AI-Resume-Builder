import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";

const directory = process.argv[2] ?? "client/lighthouse-report";
const files = (await readdir(directory)).filter((name) => name.endsWith(".report.json"));
assert.equal(files.length, 3, "Expected exactly 3 fresh Lighthouse reports; archive old reports before running");
const reports = await Promise.all(files.map(async (name) => JSON.parse(await readFile(join(directory, name), "utf8"))));
for (const report of reports) {
  assert.equal(report.configSettings.formFactor, "mobile", "Use the Phase 11 mobile configuration");
  assert.equal(report.configSettings.throttlingMethod, "simulate");
  assert.equal(new URL(report.finalUrl ?? report.requestedUrl).pathname, "/", "Audit the landing page");
}
const median = (values) => {
  assert.ok(values.every(Number.isFinite), "Missing Lighthouse metric");
  return [...values].sort((a,b) => a-b)[1];
};
const metrics = {
  performance: median(reports.map((r) => r.categories.performance.score)),
  accessibility: median(reports.map((r) => r.categories.accessibility.score)),
  bestPractices: median(reports.map((r) => r.categories["best-practices"].score)),
  lcpMs: median(reports.map((r) => r.audits["largest-contentful-paint"].numericValue)),
  tbtMs: median(reports.map((r) => r.audits["total-blocking-time"].numericValue)),
  cls: median(reports.map((r) => r.audits["cumulative-layout-shift"].numericValue)),
  seo: median(reports.map((r) => r.categories.seo.score)),
};
console.table(metrics);
assert.ok(metrics.performance >= 0.80, "Performance below 80");
assert.ok(metrics.accessibility >= 0.95, "Accessibility below 95");
assert.ok(metrics.bestPractices >= 0.90, "Best practices below 90");
assert.ok(metrics.lcpMs <= 3500, "LCP above initial 3.5s lab gate");
assert.ok(metrics.tbtMs <= 350, "Median TBT above initial 350ms lab gate");
assert.ok(metrics.cls <= 0.1, "CLS above 0.1");
// SEO in an isolated/noindex build is informational, not production SEO evidence.
console.log("Lighthouse median lab gates passed.");
