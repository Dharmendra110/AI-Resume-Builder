import { mkdir, writeFile } from "node:fs/promises";
import { performance } from "node:perf_hooks";
import { createDefaultResume, createProject } from "../src/constants/defaultResume.js";
import { getEditorPayload } from "../src/services/resumeService.js";
import { buildEditorPatch } from "../src/features/resumes/resumeSaveQueue.js";

const median = (values) => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];
const bytes = (value) => Buffer.byteLength(JSON.stringify(value));

function measure(makeBody, runs = 101) {
  makeBody(); // Warm-up.
  const timings = [];
  let body;
  for (let i = 0; i < runs; i++) {
    const start = performance.now();
    body = JSON.stringify(makeBody());
    timings.push(performance.now() - start);
  }
  return { bytes: Buffer.byteLength(body), medianMs: median(timings) };
}

const results = [];
for (const size of ["short", "long"]) {
  const resume = {
    ...createDefaultResume(),
    title: "Synthetic baseline",
    summary: "Software developer",
    projects: Array.from({ length: size === "long" ? 5 : 1 }, (_, index) => ({
      ...createProject(), title: `Example Project ${index + 1}`,
      description: "Developed reusable software components. ".repeat(size === "long" ? 20 : 2),
    })),
  };
  const baseline = getEditorPayload(resume);
  for (const [field, next] of [
    ["title", { ...resume, title: "Synthetic updated title" }],
    ["summary", { ...resume, summary: "React and Node.js developer" }],
    ["projects", { ...resume, projects: resume.projects.map((project, index) =>
      index === 0 ? { ...project, title: "Updated project" } : project) }],
  ]) {
    const before = measure(() => ({ ...getEditorPayload(next), revision: 3 }));
    const after = measure(() => ({ ...buildEditorPatch(baseline, getEditorPayload(next)), revision: 3 }));
    const fullSize = bytes({ ...getEditorPayload(next), revision: 3 });
    if (after.bytes >= fullSize) throw new Error("Expected changed-field payload smaller than full payload");
    results.push({
      size, field,
      fullPatchBytes: before.bytes, changedFieldPatchBytes: after.bytes,
      bytesReducedPercent: Number((100 * (1 - after.bytes / before.bytes)).toFixed(2)),
      fullPayloadMedianMs: before.medianMs,
      changedFieldPayloadMedianMs: after.medianMs,
    });
  }
}
console.table(results);
await mkdir("test-results", { recursive: true });
await writeFile("test-results/autosave-network-baseline.json", JSON.stringify({
  kind: "synthetic local serialization benchmark (not HTTP latency)",
  timestamp: new Date().toISOString(), node: process.version, results,
}, null, 2));
