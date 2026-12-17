import { test, before, after } from "node:test";

import assert from "node:assert/strict";

import request from "supertest";

import { randomUUID } from "node:crypto";

import { createTestEnvironment } from "./helpers/testEnvironment.js";

let environment;

before(async () => {
  environment = await createTestEnvironment();
});

after(async () => {
  await environment?.close();
});

async function register() {
  const agent = request.agent(environment.app);

  const response = await environment
    .writeRequest(agent.post("/api/v1/auth/register"))
    .send({
      name: "Security Test User",

      email: `${randomUUID()}@example.com`,

      password: "ExamplePassword123!",
    });

  assert.equal(response.status, 201);

  return {
    agent,

    user: response.body.data.user,
  };
}

async function createResume(agent) {
  const response = await environment
    .writeRequest(agent.post("/api/v1/resumes"))
    .send({
      title: "Security Test Resume",
    });

  assert.equal(response.status, 201);

  return response.body.data;
}

// =====================================
// UNAUTHENTICATED ACCESS
// =====================================

test("guest cannot read cloud resumes", async () => {
  const response = await request(environment.app).get("/api/v1/resumes");

  assert.equal(response.status, 401);
});

// =====================================
// CSRF PROTECTION
// =====================================

test("authenticated writes require CSRF header", async () => {
  const { agent } = await register();

  const response = await agent
    .post("/api/v1/resumes")
    .set("Origin", environment.origin)
    .send({
      title: "Invalid CSRF",
    });

  assert.equal(response.status, 403);
});

// =====================================
// ACCOUNT ISOLATION
// =====================================

test("another user cannot read a private resume", async () => {
  const first = await register();
  const second = await register();

  const resume = await createResume(first.agent);

  const response = await second.agent.get(`/api/v1/resumes/${resume.id}`);

  assert.equal(response.status, 404);
});

test("another user cannot update a private resume", async () => {
  const first = await register();
  const second = await register();

  const resume = await createResume(first.agent);

  const response = await environment
    .writeRequest(second.agent.patch(`/api/v1/resumes/${resume.id}`))
    .send({
      revision: resume.revision,

      title: "Unauthorized update",
    });

  assert.equal(response.status, 404);
});

test("another user cannot delete a private resume", async () => {
  const first = await register();
  const second = await register();

  const resume = await createResume(first.agent);

  const response = await environment
    .writeRequest(second.agent.delete(`/api/v1/resumes/${resume.id}`))
    .send({
      revision: resume.revision,
    });

  assert.equal(response.status, 404);
});

// =====================================
// MASS ASSIGNMENT PROTECTION
// =====================================

test("resume creation cannot assign another owner", async () => {
  const first = await register();
  const second = await register();

  const response = await environment
    .writeRequest(first.agent.post("/api/v1/resumes"))
    .send({
      title: "Invalid owner",

      userId: second.user.id,
    });

  assert.equal(response.status, 400);
});

// =====================================
// ADMIN-ONLY AI DIAGNOSTICS
// =====================================

test("ordinary user cannot access AI health diagnostics", async () => {
  const { agent } = await register();

  const response = await agent.get("/api/v1/ai/health");

  assert.equal(response.status, 403);
});

// =====================================
// HEALTH ENDPOINTS
// =====================================

test("versioned health endpoint works", async () => {
  const response = await request(environment.app).get("/api/v1/health");

  assert.equal(response.status, 200);
});

test("readiness detects active database", async () => {
  const response = await request(environment.app).get("/api/v1/ready");

  assert.equal(response.status, 200);
});
