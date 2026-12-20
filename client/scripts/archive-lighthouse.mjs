import { mkdir, mkdtemp, rename, access } from "node:fs/promises";

import { join } from "node:path";

import { fileURLToPath } from "node:url";

const clientRoot = fileURLToPath(new URL("../", import.meta.url));

const projectRoot = fileURLToPath(new URL("../../", import.meta.url));

const archiveRoot = join(projectRoot, "artifacts", "lighthouse-archives");

const folders = ["lighthouse-report", ".lighthouseci"];

let archiveDirectory;

for (const folder of folders) {
  const source = join(clientRoot, folder);

  try {
    await access(source);
  } catch (error) {
    if (error.code === "ENOENT") {
      continue;
    }

    throw error;
  }

  if (!archiveDirectory) {
    await mkdir(archiveRoot, {
      recursive: true,
    });

    archiveDirectory = await mkdtemp(join(archiveRoot, "run-"));
  }

  const destination = join(archiveDirectory, folder);

  await rename(source, destination);

  console.log(`Archived previous reports: ${folder}`);
}

console.log("Lighthouse output is ready for a fresh run.");
