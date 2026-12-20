import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";

export function staticClosure(manifest, roots) {
  const keys = new Set();
  const files = new Set();
  function visit(key) {
    if (keys.has(key)) return;
    const entry = manifest[key];
    if (!entry) throw new Error(`Missing manifest record: ${key}`);
    keys.add(key);
    files.add(entry.file);
    for (const file of entry.css ?? []) files.add(file);
    for (const dependency of entry.imports ?? []) visit(dependency);
  }
  for (const root of roots) visit(root);
  return { keys, files };
}

function fileMetrics(directory, files) {
  let rawBytes = 0, gzipBytes = 0;
  let largestFileBytes = 0;
  let largestFile = "";
  for (const file of files) {
    const bytes = readFileSync(join(directory, file));
    rawBytes += bytes.length;
    gzipBytes += gzipSync(bytes).length;
    if (bytes.length > largestFileBytes) {
      largestFileBytes = bytes.length;
      largestFile = file;
    }
  }
  return { fileCount: files.size, rawBytes, gzipBytes, largestFile, largestFileBytes };
}

export function readManifest(directory) {
  return JSON.parse(readFileSync(join(directory, ".vite", "manifest.json"), "utf8"));
}

export function findChunk(manifest, name) {
  return Object.keys(manifest).find((key) => manifest[key].name === name);
}

export function buildBundleReport(directory) {
  const manifest = readManifest(directory);
  const entry = Object.keys(manifest).find((key) => manifest[key].isEntry && key === "index.html");
  if (!entry) throw new Error("Missing Vite index.html entry");
  const routes = {};
  for (const name of ["LandingPage", "LoginPage", "RegisterPage", "HomePage", "BuilderPage", "TemplatesPage", "ATSAnalyzerPage", "ProfilePage"]) {
    const route = findChunk(manifest, name);
    if (!route) throw new Error(`Missing route chunk: ${name}`);
    routes[name] = fileMetrics(directory, staticClosure(manifest, [entry, route]).files);
  }
  const assetFiles = new Set(readdirSync(join(directory, "assets"), { recursive: true })
    .filter((name) => /\.(js|css)$/.test(name))
    .map((name) => join("assets", name)));
  return {
    entry: fileMetrics(directory, staticClosure(manifest, [entry]).files),
    routes,
    allJsCss: fileMetrics(directory, assetFiles),
  };
}
