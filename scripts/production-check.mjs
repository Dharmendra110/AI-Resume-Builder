import assert from "node:assert/strict";
import { performance } from "node:perf_hooks";

function origin(input, name) {
  assert.ok(input, `Provide ${name} URL explicitly`);
  const url = new URL(input);
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
  assert.ok(url.protocol === "https:" || (local && url.protocol === "http:"), "HTTPS required outside loopback");
  assert.ok(!url.username && !url.password && url.pathname === "/" && !url.search && !url.hash, "Use only an origin, without credentials or path");
  return url.origin;
}

const [frontArg, apiArg] = process.argv.slice(2);
const frontend = origin(frontArg, "frontend");
const api = origin(apiArg, "API");
const results = [];

async function check(name, run) {
  try {
    const details = await run();
    results.push({ check: name, status: "PASS", ...details });
  } catch (error) {
    results.push({ check: name, status: "FAIL", reason: error.message });
  }
}

async function get(base, path, headers = {}) {
  const started = performance.now();
  const response = await fetch(new URL(path, base), {
    headers, redirect: "error", signal: AbortSignal.timeout(30000),
  });
  const body = await response.text();
  return { response, body, ms: Math.round(performance.now() - started) };
}
function noStore(response) {
  assert.match(response.headers.get("cache-control") ?? "", /\bno-store\b/i);
  assert.notEqual((response.headers.get("x-vercel-cache") ?? "").toUpperCase(), "HIT");
}
function checkCors(response) {
  if (frontend !== api) {
    assert.equal(response.headers.get("access-control-allow-origin"), frontend);
    assert.equal(response.headers.get("access-control-allow-credentials"), "true");
  }
}

let landing;
await check("Landing HTML", async () => {
  const result = await get(frontend, "/");
  assert.equal(result.response.status, 200);
  assert.match(result.response.headers.get("content-type") ?? "", /text\/html/);
  landing = result.body;
  return { ms: result.ms };
});
await check("SPA login direct navigation", async () => {
  const result = await get(frontend, "/login");
  assert.equal(result.response.status, 200);
  assert.match(result.response.headers.get("content-type") ?? "", /text\/html/);
  return { ms: result.ms };
});
await check("Vite asset serves JS with long-lived cache", async () => {
  const match = landing?.match(/<script\b[^>]*\bsrc=["']([^"']+\.js)["']/i);
  assert.ok(match, "Vite module entry not found");
  const asset = new URL(match[1], frontend);
  assert.equal(asset.origin, frontend);
  assert.match(asset.pathname, /^\/assets\//);
  const result = await get(frontend, asset.pathname);
  assert.equal(result.response.status, 200);
  assert.match(result.response.headers.get("content-type") ?? "", /javascript|ecmascript/);
  const cache = result.response.headers.get("cache-control") ?? "";
  assert.match(cache, /immutable/i);
  assert.match(cache, /max-age=31536000/i);
  return { ms: result.ms };
});
await check("API health", async () => {
  const { response, body, ms } = await get(api, "/api/v1/health", { Origin: frontend });
  assert.equal(response.status, 200);
  assert.equal(JSON.parse(body).data.status, "alive");
  noStore(response);
  checkCors(response);
  return { ms };
});
await check("DB readiness (3 low-volume samples)", async () => {
  const times = [];
  for (let i = 0; i < 3; i++) {
    const { response, body, ms } = await get(api, "/api/v1/ready", { Origin: frontend });
    assert.equal(response.status, 200);
    assert.equal(JSON.parse(body).data.database, "connected");
    noStore(response);
    times.push(ms);
  }
  return { firstMs: times[0], medianMs: [...times].sort((a,b) => a-b)[1] };
});
await check("Resume list rejects unauthenticated access", async () => {
  const { response } = await get(api, "/api/v1/resumes", { Origin: frontend });
  assert.equal(response.status, 401);
  noStore(response);
  checkCors(response);
});
await check("Metrics rejects unauthenticated access", async () => {
  const { response } = await get(api, "/api/v1/metrics/runtime", { Origin: frontend });
  assert.equal(response.status, 401);
  noStore(response);
});
await check("Untrusted origin cannot read private API", async () => {
  const { response } = await get(api, "/api/v1/resumes", { Origin: "https://untrusted.example" });
  assert.equal(response.status, 403);
  assert.equal(response.headers.get("access-control-allow-origin"), null);
  noStore(response);
});
console.table(results);
if (results.some((row) => row.status !== "PASS")) process.exitCode = 1;
