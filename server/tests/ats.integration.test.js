import {
  test,
  before,
  after,
} from "node:test";

import assert from "node:assert/strict";

import mongoose from "mongoose";

import request from "supertest";

import {
  MongoMemoryServer,
} from "mongodb-memory-server";

import {
  randomUUID,
  randomBytes,
} from "node:crypto";

let mongo;
let app;
let models;

const origin =
  "http://localhost:5173";

const write = req =>
  req
    .set("Origin", origin)
    .set(
      "X-CSRF-Token",
      "resume-app"
    );

before(async () => {
  mongo =
    await MongoMemoryServer.create();

  process.env.NODE_ENV = "test";

  process.env.MONGODB_URI =
    mongo.getUri();

  process.env.CLIENT_ORIGINS =
    origin;

  process.env.JWT_ACCESS_SECRET =
    randomBytes(64).toString("hex");

  process.env.JWT_REFRESH_SECRET =
    randomBytes(64).toString("hex");

  process.env.COOKIE_SECURE = "false";

  process.env.COOKIE_SAME_SITE = "lax";

  process.env.AI_ENABLED = "false";

  const appModule =
    await import("../src/app.js");

  app = appModule.default;

  models = await import(
    "../src/models/index.js"
  );

  await mongoose.connect(
    mongo.getUri()
  );

  await Promise.all([
    models.User.createIndexes(),

    models.Resume.createIndexes(),

    models.Session.createIndexes(),

    models.ATSAnalysis.createIndexes(),
  ]);
});

after(async () => {
  await mongoose.disconnect();

  await mongo?.stop();
});

async function createUser() {
  const agent =
    request.agent(app);

  const response =
    await write(
      agent.post(
        "/api/v1/auth/register"
      )
    ).send({
      name: "ATS Test User",

      email:
        `${randomUUID()}@example.com`,

      password:
        "ExamplePassword123!",
    });

  assert.equal(
    response.status,
    201
  );

  return agent;
}

async function createResume(agent) {
  const response =
    await write(
      agent.post(
        "/api/v1/resumes"
      )
    ).send({
      title: "Developer Resume",

      resumeType: "fresher",

      personalInfo: {
        fullName: "ATS Test User",
        jobTitle: "React Developer",
      },

      skills: {
        technical: [
          "React",
          "JavaScript",
        ],
      },
    });

  assert.equal(
    response.status,
    201
  );

  return response.body.data;
}

async function analyze(
  agent,
  resumeId,
  options = {}
) {
  return write(
    agent.post(
      "/api/v1/ats/analyze"
    )
  ).send({
    resumeId,

    jobDescription:
      "Required: React, JavaScript",

    includeAI: false,

    ...options,
  });
}

test(
  "anonymous ATS request is rejected",
  async () => {
    const response =
      await analyze(
        request(app),
        randomUUID()
      );

    assert.equal(
      response.status,
      401
    );
  }
);

test(
  "ATS analysis can run without enabled AI",
  async () => {
    const agent = await createUser();

    const resume =
      await createResume(agent);

    const response =
      await analyze(
        agent,
        resume.id
      );

    assert.equal(
      response.status,
      201
    );

    assert.equal(
      response.body.data
        .categories.length,

      6
    );

    assert.equal(
      response.body.meta.aiStatus,

      "not_requested"
    );
  }
);

test(
  "another user cannot analyze a private resume",
  async () => {
    const first = await createUser();

    const second = await createUser();

    const resume =
      await createResume(first);

    const response =
      await analyze(
        second,
        resume.id
      );

    assert.equal(
      response.status,
      404
    );
  }
);

test(
  "ATS history is saved and owner-scoped",
  async () => {
    const agent = await createUser();

    const other = await createUser();

    const resume =
      await createResume(agent);

    const result =
      await analyze(
        agent,
        resume.id
      );

    assert.equal(result.status, 201);

    const history =
      await agent.get(
        `/api/v1/ats/history?resumeId=${resume.id}`
      );

    assert.equal(history.status, 200);

    assert.equal(
      history.body.data.length,
      1
    );

    const forbidden =
      await other.get(
        `/api/v1/ats/${result.body.data.id}`
      );

    assert.equal(
      forbidden.status,
      404
    );
  }
);

test(
  "identical job configurations can be compared",
  async () => {
    const agent = await createUser();

    const resume =
      await createResume(agent);

    const first =
      await analyze(agent, resume.id);

    const second =
      await analyze(agent, resume.id);

    assert.equal(first.status, 201);
    assert.equal(second.status, 201);

    const result =
      await agent.get(
        `/api/v1/ats/compare?previousId=${first.body.data.id}&currentId=${second.body.data.id}`
      );

    assert.equal(result.status, 200);

    assert.equal(
      result.body.data.difference,
      0
    );
  }
);

test(
  "different job configurations cannot be compared",
  async () => {
    const agent = await createUser();

    const resume =
      await createResume(agent);

    const first =
      await analyze(
        agent,
        resume.id,

        {
          jobDescription:
            "Required: React",
        }
      );

    const second =
      await analyze(
        agent,
        resume.id,

        {
          jobDescription:
            "Required: Docker",
        }
      );

    assert.equal(first.status, 201);
    assert.equal(second.status, 201);

    const result =
      await agent.get(
        `/api/v1/ats/compare?previousId=${first.body.data.id}&currentId=${second.body.data.id}`
      );

    assert.equal(result.status, 400);

    assert.equal(
      result.body.code,
      "ATS_NOT_COMPARABLE"
    );
  }
);

test(
  "AI failure preserves deterministic analysis",
  async () => {
    const agent = await createUser();

    const resume =
      await createResume(agent);

    const response =
      await analyze(
        agent,
        resume.id,

        {
          includeAI: true,
        }
      );

    assert.equal(
      response.status,
      201
    );

    assert.equal(
      response.body.meta.aiStatus,
      "unavailable"
    );

    assert.equal(
      typeof response.body.data.score,
      "number"
    );
  }
);

test(
  "owner can delete an analysis",
  async () => {
    const agent = await createUser();

    const resume =
      await createResume(agent);

    const created =
      await analyze(
        agent,
        resume.id
      );

    assert.equal(created.status, 201);

    const id =
      created.body.data.id;

    const removed =
      await write(
        agent.delete(
          `/api/v1/ats/${id}`
        )
      );

    assert.equal(
      removed.status,
      204
    );

    const result =
      await agent.get(
        `/api/v1/ats/${id}`
      );

    assert.equal(
      result.status,
      404
    );
  }
);