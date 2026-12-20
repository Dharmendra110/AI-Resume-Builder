import { once } from "node:events";
import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import assert from "node:assert/strict";
import request from "supertest";
import { createTestEnvironment } from "../../tests/helpers/testEnvironment.js";

let env;
let server;
const samples = [];
const mb = (value) => +(value / 1024 / 1024).toFixed(2);

try {
  assert.equal(typeof global.gc, "function", "Run with --expose-gc (isolated only).");
  env = await createTestEnvironment({ origin: "http://127.0.0.1:4173" });
  server = env.app.listen(0, "127.0.0.1");
  await once(server, "listening");
  const agent = request.agent(server);
  const email = `${randomUUID()}@example.com`;
  const registration = await env.writeRequest(agent.post("/api/v1/auth/register")).send({
    name: "Synthetic memory test", email, password: "ExamplePassword123!",
  });
  assert.equal(registration.status, 201);
  const user = await env.models.User.findOne({ email }).select("_id");
  await env.models.Resume.insertMany(Array.from({ length: 30 }, (_, i) => ({
    userId: user._id, clientId: randomUUID(), title: `Synthetic ${i}`,
  })));
  async function wave(count) {
    await Promise.all(Array.from({ length: 4 }, async () => {
      for (let i = 0; i < count / 4; i++) {
        const response = await agent.get("/api/v1/resumes?limit=12").timeout({ deadline: 15000 });
        assert.equal(response.status, 200);
        assert.equal(response.body.data.length, 12);
      }
    }));
  }
  await wave(40);
  for (let round = 0; round <= 6; round++) {
    if (round) await wave(100);
    await new Promise((resolve) => setImmediate(resolve));
    global.gc();
    await new Promise((resolve) => setImmediate(resolve));
    global.gc();
    const memory = process.memoryUsage();
    samples.push({
      round, requestsSinceWarmup: round * 100,
      heapUsedMB: mb(memory.heapUsed), rssMB: mb(memory.rss), externalMB: mb(memory.external),
    });
  }
  console.table(samples);
  const output = new URL("../../performance-results/", import.meta.url);
  await mkdir(output, { recursive: true });
  await writeFile(new URL("memory.json", output), JSON.stringify({
    nodeVersion: process.version, platform: process.platform, samples,
    retainedHeapDeltaMB: +(samples.at(-1).heapUsedMB - samples[0].heapUsedMB).toFixed(2),
    note: "Diagnostic only; same-process HTTP client included. Not proof of a leak or absence of one.",
  }, null, 2));
} catch (error) {
  console.error("Isolated memory benchmark failed:", error.message);
  process.exitCode = 1;
} finally {
  try {
    if (server) await new Promise((resolve) => server.close(resolve));
  } finally { await env?.close(); }
}
