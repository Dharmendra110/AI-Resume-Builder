import test from "node:test";
import assert from "node:assert/strict";
import { manualChunks } from "../scripts/bundleChunks.js";
import { staticClosure } from "../scripts/bundleReport.js";

test("route static closure deduplicates common JS/CSS and skips dynamic chunks", () => {
  const graph = {
    index: { file: "entry.js", imports: ["common"], dynamicImports: ["ai"] },
    landing: { file: "landing.js", imports: ["common"], css: ["main.css"] },
    common: { file: "common.js", css: ["main.css"] },
    ai: { file: "ai.js" },
  };
  assert.deepEqual([...staticClosure(graph, ["index", "landing"]).files].sort(),
    ["common.js", "entry.js", "landing.js", "main.css"]);
});

test("manifest traversal handles shared cycles and rejects missing imports", () => {
  assert.equal(staticClosure({ a: { file: "a.js", imports: ["a"] } }, ["a"]).files.size, 1);
  assert.throws(() => staticClosure({ a: { file: "a.js", imports: ["b"] } }, ["a"]), /Missing manifest/);
});

test("manual chunks work on Windows and POSIX, not route-specific icons or pagination", () => {
  assert.equal(manualChunks("C:\\repo\\node_modules\\react\\index.js"), "vendor-core");
  assert.equal(manualChunks("/repo/node_modules/@reduxjs/toolkit/dist/index.js"), "vendor-core");
  assert.equal(manualChunks("/repo/src/components/resume/templates/ClassicTemplate.jsx"), "resume-renderer");
  assert.equal(manualChunks("/repo/node_modules/lucide-react/dist/icon.js"), undefined);
  assert.equal(manualChunks("/repo/src/components/resume/pagination/PaginatedResume.jsx"), undefined);
});
