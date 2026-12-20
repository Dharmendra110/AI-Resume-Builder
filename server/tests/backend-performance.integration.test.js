import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import request from "supertest";
import { createTestEnvironment } from "./helpers/testEnvironment.js";

let env;
before(async () => { env = await createTestEnvironment(); });
after(async () => { await env?.close(); });

async function account() {
  const agent = request.agent(env.app);
  const response = await env.writeRequest(agent.post("/api/v1/auth/register")).send({
    name: "Phase 12 Test", email: `${randomUUID()}@example.com`, password: "ExamplePassword123!",
  });
  assert.equal(response.status, 201);
  return { agent, user: response.body.data.user };
}

test("favorite CAS allows one write, rejects stale revision and isolates owners", async () => {
  const a = await account();
  const b = await account();
  const created = await env.writeRequest(a.agent.post("/api/v1/resumes")).send({ title: "Test" });
  assert.equal(created.status, 201);
  const { id, revision } = created.body.data;
  const path = `/api/v1/resumes/${id}/favorite`;
  const write = (agent, rev) => env.writeRequest(agent.patch(path)).send({ revision: rev, isFavorite: true });
  const responses = await Promise.all([write(a.agent, revision), write(a.agent, revision)]);
  assert.deepEqual(responses.map((r) => r.status).sort(), [200, 409]);
  const result = responses.find((r) => r.status === 200).body.data;
  assert.equal(result.revision, revision + 1);
  assert.equal(result.isFavorite, true);
  assert.equal((await write(b.agent, result.revision)).status, 404);
  const noOp = await write(a.agent, result.revision);
  assert.equal(noOp.status, 200);
  assert.equal(noOp.body.data.revision, result.revision);
  const list = await a.agent.get("/api/v1/resumes?favorite=true");
  assert.equal(list.status, 200);
  assert.equal(list.body.data[0].id, id);
  assert.equal(list.body.data[0].userId, undefined);
});

test("catalog requires authentication and compression never includes private routes", async () => {
  const guest = await request(env.app).get("/api/v1/templates").set("Accept-Encoding", "gzip");
  assert.equal(guest.status, 401);
  assert.equal(guest.headers["content-encoding"], undefined);
  const { agent } = await account();
  const catalog = await agent.get("/api/v1/templates").set("Accept-Encoding", "gzip");
  assert.equal(catalog.status, 200);
  assert.equal(catalog.body.data.length, 6);
  assert.equal(catalog.headers["cache-control"], "no-store");
  assert.equal(catalog.headers["content-encoding"], "gzip");
  const identity = await agent.get("/api/v1/templates").set("Accept-Encoding", "identity");
  assert.deepEqual(identity.body, catalog.body);
  const profile = await agent.get("/api/v1/auth/me").set("Accept-Encoding", "gzip");
  assert.equal(profile.status, 200);
  assert.equal(profile.headers["content-encoding"], undefined);
});

test("stable index declarations and existing unique owner index are present", async () => {
  const indexes = await env.models.Resume.collection.indexes();
  for (const name of ["user_recent_stable_v2", "user_favorite_stable_v2", "user_type_stable_v2", "user_title_stable_v2"]) {
    assert.ok(indexes.some((index) => index.name === name));
  }
  assert.ok(indexes.some((index) => index.name === "unique_user_client_resume" && index.unique));
});

test("same timestamps preserve pagination order; import skips duplicate IDs", async () => {
  const { agent, user } = await account();
  const owned = await env.models.User.findOne({ email: user.email }).select("_id");
  const updatedAt = new Date("2025-01-01T00:00:00.000Z");
  const documents = await env.models.Resume.insertMany(Array.from({ length: 5 }, (_, i) => ({
    userId: owned._id, clientId: randomUUID(), title: `Same ${i}`, updatedAt,
  })));
  const expected = [...documents].sort((a, b) => String(b._id).localeCompare(String(a._id))).map((d) => d.clientId);
  const pages = [];
  for (let page = 1; page <= 3; page++) {
    const response = await agent.get(`/api/v1/resumes?limit=2&page=${page}`);
    assert.equal(response.status, 200);
    pages.push(...response.body.data.map((r) => r.id));
  }
  assert.deepEqual(pages, expected);
  const id = randomUUID();
  const response = await env.writeRequest(agent.post("/api/v1/resumes/import")).send({
    resumes: [{ id, title: "First" }, { id, title: "Duplicate" }],
  });
  assert.equal(response.status, 200);
  assert.equal(response.body.data.imported, 1);
  assert.equal(response.body.data.skipped, 1);
  const current = await agent.get(`/api/v1/resumes/${id}`);
  assert.equal(current.body.data.title, "First");
});

test("runtime metrics remain admin-only and no-store", async () => {
  const guest = await request(env.app).get("/api/v1/metrics/runtime");
  assert.equal(guest.status, 401);
  const { agent, user } = await account();
  const denied = await agent.get("/api/v1/metrics/runtime");
  assert.equal(denied.status, 403);
  // Only a synthetic account in the isolated test database is promoted.
  await env.models.User.updateOne({ email: user.email }, { $set: { role: "admin" } });
  const result = await agent.get("/api/v1/metrics/runtime");
  assert.equal(result.status, 200);
  assert.equal(result.headers["cache-control"], "no-store");
  assert.ok(result.body.data.performance.requests);
});
