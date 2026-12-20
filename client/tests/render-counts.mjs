import { build } from "esbuild";
import { mkdtemp, rm } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const dir = dirname(fileURLToPath(import.meta.url));
const temp = await mkdtemp(join(dir, ".render-counts-"));
try {
  const outfile = join(temp, "harness.mjs");
  await build({
    entryPoints: [join(dir, "fixtures/renderCounts.jsx")],
    bundle: true, packages: "external", platform: "node", format: "esm",
    jsx: "automatic", outfile,
  });
  await import(pathToFileURL(outfile).href);
} finally {
  await rm(temp, { recursive: true, force: true });
}
