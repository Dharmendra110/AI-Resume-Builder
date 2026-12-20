import assert from "node:assert/strict";
import { readManifest, findChunk, staticClosure } from "./bundleReport.js";

const manifest = readManifest(process.argv[2] ?? "dist");
function chunk(name) {
  const key = findChunk(manifest, name);
  assert.ok(key, `Missing ${name} chunk`);
  return key;
}

const renderer =
  findChunk(manifest, "ResumeRenderer") ??
  findChunk(manifest, "resume-renderer");
assert.ok(renderer, "Missing resume renderer chunk");

const landing = staticClosure(manifest, [
  "index.html",
  chunk("LandingPage"),
]).keys;
const builder = staticClosure(manifest, [
  "index.html",
  chunk("BuilderPage"),
]).keys;
const gallery = staticClosure(manifest, [
  "index.html",
  chunk("TemplatesPage"),
]).keys;

assert.ok(!landing.has(renderer), "Resume renderer leaked into landing");
for (const name of [
  "ScaledResumePreview",
  "AIWorkspace",
  "AIImprovementModal",
  "ATSAnalyzerPage",
  "BuilderPage",
  "TemplatePreviewModal",
]) {
  assert.ok(
    !landing.has(chunk(name)),
    `${name} leaked into initial landing graph`,
  );
}
for (const name of [
  "AIWorkspace",
  "AIImprovementModal",
  "ATSAnalyzerPage",
  "TemplatePreviewModal",
]) {
  assert.ok(
    !builder.has(chunk(name)),
    `${name} leaked into initial builder graph`,
  );
}
assert.ok(
  !gallery.has(chunk("TemplatePreviewModal")),
  "Template modal eagerly loaded",
);
assert.ok(builder.has(renderer), "Builder must load actual resume renderer");
console.log("Production static import boundaries passed.");
