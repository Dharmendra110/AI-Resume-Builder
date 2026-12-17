import assert from "node:assert/strict";

const input = process.argv[2] || "http://localhost:8138";

const base = new URL(input);

const results = [];

// ==========================================
// API REQUEST
// ==========================================

async function request(path, options = {}) {
  return fetch(new URL(path, base), {
    ...options,
    redirect: "error",
    signal: AbortSignal.timeout(30000),
  });
}

// ==========================================
// TEST RUNNER
// ==========================================

async function check(name, run) {
  try {
    await run();

    results.push({
      check: name,
      status: "PASS",
    });
  } catch (error) {
    results.push({
      check: name,
      status: "FAIL",
      reason: error.message,
    });
  }
}

// ==========================================
// TEST 1 — API HEALTH
// ==========================================

await check("API health", async () => {
  const response = await request("/api/v1/health");

  assert.equal(response.status, 200);

  const data = await response.json();

  assert.equal(data.success, true);

  assert.equal(data.data.status, "alive");
});

// ==========================================
// TEST 2 — DATABASE READINESS
// ==========================================

await check("MongoDB readiness", async () => {
  const response = await request("/api/v1/ready");

  assert.equal(response.status, 200);

  const data = await response.json();

  assert.equal(data.success, true);

  assert.equal(data.data.status, "ready");

  assert.equal(data.data.database, "connected");
});

// ==========================================
// TEST 3 — AUTHENTICATION
// ==========================================

await check("Private resumes require authentication", async () => {
  const response = await request("/api/v1/resumes");

  assert.equal(response.status, 401);
});

// ==========================================
// TEST 4 — CSRF PROTECTION
// ==========================================

await check("Missing CSRF header is rejected", async () => {
  const response = await request("/api/v1/auth/login", {
    method: "POST",

    headers: {
      Origin: process.env.SMOKE_CLIENT_ORIGIN || base.origin,
      "Content-Type": "application/json",
    },

    body: JSON.stringify({}),
  });

  assert.equal(response.status, 403);
});

// ==========================================
// TEST 5 — CORS PROTECTION
// ==========================================

await check("Untrusted origin is rejected", async () => {
  const response = await request("/api/v1/auth/login", {
    method: "POST",

    headers: {
      Origin: "https://untrusted.example",
      "Content-Type": "application/json",
      "X-CSRF-Token": "resume-app",
    },

    body: JSON.stringify({}),
  });

  assert.equal(response.status, 403);
});

// ==========================================
// FINAL REPORT
// ==========================================

const passed = results.filter((result) => result.status === "PASS").length;

const failed = results.length - passed;

console.log("\nSmoke Test Report\n");

console.table(results);

console.log(`Total: ${results.length}`);
console.log(`Passed: ${passed}`);
console.log(`Failed: ${failed}`);

if (failed > 0) {
  process.exitCode = 1;
}
