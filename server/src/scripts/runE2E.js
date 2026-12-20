import { spawn } from "node:child_process";
import { createServer } from "node:net";
import { setTimeout as sleep } from "node:timers/promises";
import { randomBytes } from "node:crypto";
import { fileURLToPath } from "node:url";
import { MongoMemoryServer } from "mongodb-memory-server";

const serverDirectory = fileURLToPath(new URL("../../", import.meta.url));
const clientDirectory = fileURLToPath(
  new URL("../../../client/", import.meta.url),
);
const host = "127.0.0.1";
const apiPort = 18138;
const frontendPort = 4173;
const apiUrl = `http://${host}:${apiPort}`;
const frontendUrl = `http://${host}:${frontendPort}`;
const perf = process.argv.includes("--performance");
const lighthouse = process.argv.includes("--lighthouse");
const windows = process.platform === "win32";
const npmCli = process.env.npm_execpath;
const children = new Set();
const abort = new AbortController();
let mongo;
let backend;

function cancel() {
  abort.abort();
}
process.once("SIGINT", cancel);
process.once("SIGTERM", cancel);

function checkPort(port) {
  return new Promise((resolve, reject) => {
    const probe = createServer();
    probe.once("error", () =>
      reject(
        new Error(
          `Required port ${port} is unavailable. Stop the existing server first.`,
        ),
      ),
    );
    probe.listen(port, host, () =>
      probe.close((error) => (error ? reject(error) : resolve())),
    );
  });
}

// No shell interpolation of args. npm_execpath is provided by npm run.
function launch(args, options) {
  abort.signal.throwIfAborted();
  const child = spawn(process.execPath, args, {
    ...options,
    stdio: "inherit",
    shell: false,
    detached: !windows,
  });
  const result = new Promise((resolve) => {
    child.once("error", (error) => resolve({ error }));
    child.once("exit", (code, signal) => resolve({ code, signal }));
  });
  const entry = { child, result };
  children.add(entry);
  return entry;
}

async function stop(entry) {
  if (!entry) return;
  const { child, result } = entry;
  if (!child.pid) {
    await result;
    return;
  }
  if (windows) {
    // Terminate only a child PID that this runner launched and is still alive.
    if (child.exitCode === null && child.signalCode === null) {
      await new Promise((resolve) => {
        const killer = spawn(
          "taskkill.exe",
          ["/PID", String(child.pid), "/T", "/F"],
          {
            stdio: "ignore",
            shell: false,
            windowsHide: true,
          },
        );
        killer.once("error", resolve);
        killer.once("exit", resolve);
      });
      if (child.exitCode === null && child.signalCode === null) child.kill();
    }
  } else {
    try {
      process.kill(-child.pid, "SIGTERM");
    } catch (error) {
      if (error.code !== "ESRCH") throw error;
    }
  }
  const done = await Promise.race([
    result.then(() => true),
    sleep(5000, false),
  ]);
  if (!windows) {
    // Clean up any remaining descendants in our separate process group.
    try {
      process.kill(-child.pid, "SIGKILL");
    } catch (error) {
      if (error.code !== "ESRCH") throw error;
    }
  } else if (!done) {
    child.kill("SIGKILL");
  }
  if (!done) {
    const ended = await Promise.race([
      result.then(() => true),
      sleep(5000, false),
    ]);
    if (!ended) throw new Error("Unable to stop isolated child process");
  }
}

async function runNpm(script, env) {
  const entry = launch([npmCli, "run", script], { cwd: clientDirectory, env });
  let cancelWait;
  try {
    const cancelled = new Promise((resolve) => {
      cancelWait = () => resolve({ cancelled: true });
      abort.signal.addEventListener("abort", cancelWait, { once: true });
      if (abort.signal.aborted) cancelWait();
    });
    const result = await Promise.race([entry.result, cancelled]);
    if (result.cancelled) throw new Error("Isolated run cancelled.");
    if (result.error) throw result.error;
    if (result.code !== 0)
      throw new Error(`${script} failed: ${result.code ?? result.signal}`);
  } finally {
    abort.signal.removeEventListener("abort", cancelWait);
    await stop(entry);
    children.delete(entry);
  }
}

async function waitForBackend() {
  const deadline = Date.now() + 30000;
  while (Date.now() < deadline) {
    abort.signal.throwIfAborted();
    if (
      backend.child.exitCode !== null ||
      backend.child.signalCode !== null ||
      !backend.child.pid
    ) {
      throw new Error("Isolated backend stopped unexpectedly.");
    }
    try {
      const response = await fetch(`${apiUrl}/health/ready`, {
        signal: AbortSignal.any([abort.signal, AbortSignal.timeout(1000)]),
      });
      if (response.ok) return;
    } catch {
      /* retry until deadline */
    }
    await sleep(500, undefined, { signal: abort.signal });
  }
  throw new Error("Isolated backend did not become ready.");
}

try {
  if (perf && lighthouse) throw new Error("Choose one mode.");
  if (!npmCli) throw new Error("Run this script through npm run.");
  await checkPort(apiPort);
  await checkPort(frontendPort);
  mongo = await MongoMemoryServer.create();
  abort.signal.throwIfAborted();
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
  backend = launch(["src/server.js"], { cwd: serverDirectory, env: testEnv });
  await waitForBackend();
  const clientEnv = {
    ...testEnv,
    NODE_ENV: "production",
    VITE_PERFORMANCE: perf ? "true" : "false",
    VITE_WEB_VITALS: "false",
    ...(lighthouse
      ? { VITE_SITE_URL: process.env.LIGHTHOUSE_SITE_URL || "" }
      : {}),
  };
  const script = lighthouse
    ? "lighthouse:ci"
    : perf
      ? "test:performance"
      : "test:e2e";
  console.log("[E2E Configuration]", {
    script,
    backend: apiUrl,
    frontend: frontendUrl,
  });
  await runNpm("build", clientEnv);
  await runNpm(script, clientEnv);
} catch (error) {
  console.error("Isolated E2E failed:", error.message);
  process.exitCode = abort.signal.aborted ? 130 : 1;
} finally {
  for (const entry of [...children].reverse()) {
    try {
      await stop(entry);
    } catch (error) {
      console.error("Child cleanup failed:", error.message);
      process.exitCode = 1;
    }
  }
  try {
    await mongo?.stop();
  } catch (error) {
    console.error("Mongo cleanup failed:", error.message);
    process.exitCode = 1;
  }
  process.removeListener("SIGINT", cancel);
  process.removeListener("SIGTERM", cancel);
}
