import { spawn } from "node:child_process";

import { once } from "node:events";

import { setTimeout as sleep } from "node:timers/promises";

import { randomBytes } from "node:crypto";

import { fileURLToPath } from "node:url";

import { MongoMemoryServer } from "mongodb-memory-server";

const serverDirectory = fileURLToPath(new URL("../../", import.meta.url));

const clientDirectory = fileURLToPath(
  new URL("../../../client/", import.meta.url),
);

const apiPort = 18138;

const frontendPort = 4173;

const apiUrl = `http://localhost:${apiPort}`;

const frontendUrl = `http://localhost:${frontendPort}`;

const npmCommand = process.platform === "win32" ? "npm.cmd" : "npm";

let mongo;

let server;

let activeChild;

const startProcess = (command, args, options) =>
  spawn(command, args, {
    stdio: "inherit",

    ...options,
  });

async function run(command, args, options) {
  const child = startProcess(command, args, options);

  activeChild = child;

  try {
    const [code] = await once(child, "exit");

    if (code !== 0) {
      throw new Error(`${command} failed with code ${code}`);
    }
  } finally {
    activeChild = null;
  }
}

async function waitForBackend() {
  const deadline = Date.now() + 30000;

  while (Date.now() < deadline) {
    if (server.exitCode !== null || server.signalCode !== null) {
      throw new Error("Test backend stopped unexpectedly.");
    }

    try {
      const response = await fetch(`${apiUrl}/health/ready`, {
        signal: AbortSignal.timeout(1000),
      });

      if (response.ok) {
        return;
      }
    } catch {
      // Retry until deadline.
    }

    await sleep(500);
  }

  throw new Error("Test backend did not become ready.");
}

async function stopChild(child) {
  if (!child || child.exitCode !== null || child.signalCode !== null) {
    return;
  }

  const exited = once(child, "exit");

  child.kill("SIGTERM");

  const stopped = await Promise.race([
    exited.then(() => true),

    sleep(5000, false),
  ]);

  if (!stopped) {
    child.kill("SIGKILL");

    await exited;
  }
}

try {
  mongo = await MongoMemoryServer.create();

  const testEnv = {
    ...process.env,

    NODE_ENV: "test",

    PORT: String(apiPort),

    MONGODB_URI: mongo.getUri(),

    CLIENT_ORIGINS: frontendUrl,

    COOKIE_SECURE: "false",

    COOKIE_SAME_SITE: "lax",

    TRUST_PROXY_HOPS: "0",

    JWT_ACCESS_SECRET: randomBytes(64).toString("hex"),

    JWT_REFRESH_SECRET: randomBytes(64).toString("hex"),

    AI_ENABLED: "false",

    GEMINI_API_KEY: "",

    OLLAMA_API_KEY: "",

    RATE_LIMIT_MAX: "1000",

    AUTH_RATE_LIMIT_MAX: "1000",

    REFRESH_RATE_LIMIT_MAX: "1000",

    ATS_RATE_LIMIT_MAX: "1000",

    VITE_API_URL: apiUrl,

    E2E_API_URL: `${apiUrl}/api/v1`,

    E2E_BASE_URL: frontendUrl,

    E2E_ISOLATED: "true",
  };

  server = startProcess(
    process.execPath,

    ["src/server.js"],

    {
      cwd: serverDirectory,

      env: testEnv,
    },
  );

  server.on("error", (error) => {
    console.error("Test backend startup failed:", error.message);
  });

  await waitForBackend();

  const commandOptions = {
    cwd: clientDirectory,

    env: testEnv,

    // Required for npm.cmd on Windows.
    shell: process.platform === "win32",
  };

  await run(
    npmCommand,

    ["run", "build"],

    commandOptions,
  );

  await run(
    npmCommand,

    ["run", "test:e2e"],

    commandOptions,
  );
} catch (error) {
  console.error("Isolated E2E failed:", error.message);

  process.exitCode = 1;
} finally {
  await stopChild(activeChild);

  await stopChild(server);

  await mongo?.stop();
}
