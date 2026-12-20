import { mkdir, writeFile } from "node:fs/promises";
import { once } from "node:events";
import { performance } from "node:perf_hooks";
import { randomUUID } from "node:crypto";
import assert from "node:assert/strict";
import request from "supertest";
import mongoose from "mongoose";
import { createTestEnvironment } from "../../tests/helpers/testEnvironment.js";

let env;
let server;
function percentile(values, p) {
  const sorted = [...values].sort((a, b) => a - b);
  return +sorted[Math.ceil(p * sorted.length) - 1].toFixed(2);
}

try {
  env = await createTestEnvironment({ origin: "http://127.0.0.1:4173" });
  // The test helper initializes indexes; reconnect with actual application pool settings.
  await mongoose.disconnect();
  const { connectDB } = await import("../config/db.js");
  await connectDB();
  server = env.app.listen(0, "127.0.0.1");
  await once(server, "listening");
  const client = request.agent(server);
  const registered = await env
    .writeRequest(client.post("/api/v1/auth/register"))
    .send({
      name: "Synthetic Benchmark",
      email: `${randomUUID()}@example.com`,
      password: "ExamplePassword123!",
    });
  assert.equal(registered.status, 201);
  const user = await env.models.User.findOne({
    email: registered.body.data.user.email,
  });
  const fixtures = await env.models.Resume.insertMany(
    Array.from({ length: 100 }, (_, i) => ({
      userId: user._id,
      clientId: randomUUID(),
      title: `Synthetic ${i}`,
      isFavorite: i % 3 === 0,
    })),
  );
  const scenarios = [
    ["list", () => client.get("/api/v1/resumes?limit=12")],
    [
      "favorite list",
      () => client.get("/api/v1/resumes?favorite=true&limit=12"),
    ],
    ["single", () => client.get(`/api/v1/resumes/${fixtures[0].clientId}`)],
    ["templates", () => client.get("/api/v1/templates")],
    [
      "autosave",
      (index) =>
        env
          .writeRequest(
            client.patch(`/api/v1/resumes/${fixtures[index].clientId}`),
          )
          .send({ revision: 0, title: `Updated ${index}` }),
    ],
  ];
  const results = [];
  for (const [label, makeRequest] of scenarios) {
    for (let i = 0; i < 5; i++)
      assert.equal((await makeRequest(i + 60)).status, 200);
    const durations = [];
    let failures = 0;
    const start = performance.now();
    await Promise.all(
      Array.from({ length: 4 }, async (_, worker) => {
        for (let i = 0; i < 15; i++) {
          const began = performance.now();
          try {
            const response = await makeRequest(worker * 15 + i).timeout({
              deadline: 15000,
            });
            if (response.status !== 200 || !response.body.success) failures++;
          } catch {
            failures++;
          }
          durations.push(performance.now() - began);
        }
      }),
    );
    results.push({
      scenario: label,
      requests: durations.length,
      concurrency: 4,
      failures,
      p50Ms: percentile(durations, 0.5),
      p95Ms: percentile(durations, 0.95),
      p99Ms: percentile(durations, 0.99),
      requestsPerSecond: +(
        (durations.length * 1000) /
        (performance.now() - start)
      ).toFixed(2),
    });
  }
  console.table(results);
  const output = new URL("../../performance-results/", import.meta.url);
  await mkdir(output, { recursive: true });
  await writeFile(
    new URL("api.json", output),
    JSON.stringify(
      {
        nodeVersion: process.version,
        generatedAt: new Date().toISOString(),
        platform: process.platform,
        arch: process.arch,
        scenarios: results,
      },
      null,
      2,
    ),
  );
  assert.ok(
    results.every((row) => row.failures === 0),
    "All benchmark requests must succeed",
  );
} catch (error) {
  console.error("Isolated API benchmark failed:", error.message);
  process.exitCode = 1;
} finally {
  try {
    if (server) await new Promise((resolve) => server.close(resolve));
  } finally {
    await env?.close();
  }
}
