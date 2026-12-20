import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { buildBundleReport } from "./bundleReport.js";

const [directory = "dist", output = "test-results/bundle-report.json", baseline] = process.argv.slice(2);
const report = buildBundleReport(directory);

console.table({ entry: report.entry, ...report.routes, allJsCss: report.allJsCss });
if (baseline) {
  const before = JSON.parse(readFileSync(baseline, "utf8"));
  const oldRows = { entry: before.entry, ...before.routes, allJsCss: before.allJsCss };
  const newRows = { entry: report.entry, ...report.routes, allJsCss: report.allJsCss };
  console.table(Object.fromEntries(Object.entries(newRows).map(([name, row]) => [
    name, {
      beforeGzipBytes: oldRows[name].gzipBytes,
      afterGzipBytes: row.gzipBytes,
      deltaPercent: Number((100 * (row.gzipBytes / oldRows[name].gzipBytes - 1)).toFixed(2)),
    },
  ])));
}
mkdirSync(dirname(output), { recursive: true });
writeFileSync(output, JSON.stringify(report, null, 2));
