import { spawnSync } from "node:child_process";

import { fileURLToPath } from "node:url";

import path from "node:path";

const root = fileURLToPath(new URL("../", import.meta.url));

const npm = process.platform === "win32" ? "npm.cmd" : "npm";

const includeE2E = process.argv.includes("--e2e");

const checks = [
  {
    name: "Import/export audit",

    command: process.execPath,

    args: ["scripts/check-imports.mjs"],

    cwd: root,
  },

  {
    name: "Frontend ESLint",

    command: npm,

    args: ["run", "lint"],

    cwd: path.join(root, "client"),
  },

  {
    name: "Frontend unit tests",

    command: npm,

    args: ["test"],

    cwd: path.join(root, "client"),
  },

  {
    name: "Frontend production build",

    command: npm,

    args: ["run", "build"],

    cwd: path.join(root, "client"),
  },

  {
    name: "Backend ESLint",

    command: npm,

    args: ["run", "lint"],

    cwd: path.join(root, "server"),
  },

  {
    name: "Backend complete test suite",

    command: npm,

    args: ["run", "test:all"],

    cwd: path.join(root, "server"),
  },
];

if (includeE2E) {
  checks.push({
    name: "Isolated browser E2E",

    command: npm,

    args: ["run", "test:e2e:isolated"],

    cwd: path.join(root, "server"),
  });
}

const results = [];

for (const check of checks) {
  console.log(`\n====================================`);

  console.log(`Running: ${check.name}`);

  console.log(`====================================\n`);

  const startedAt = Date.now();

  const result = spawnSync(
    check.command,

    check.args,

    {
      cwd: check.cwd,

      stdio: "inherit",

      shell: process.platform === "win32" && check.command === npm,
    },
  );

  const passed = !result.error && result.status === 0;

  results.push({
    check: check.name,

    status: passed ? "PASS" : "FAIL",

    duration: `${((Date.now() - startedAt) / 1000).toFixed(2)}s`,
  });
}

console.log("\nFinal quality report:\n");

console.table(results);

if (results.some((result) => result.status === "FAIL")) {
  process.exitCode = 1;
}
