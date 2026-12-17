import { test, before, after } from "node:test";

import assert from "node:assert/strict";

import mongoose from "mongoose";

import request from "supertest";

import { MongoMemoryServer } from "mongodb-memory-server";

import { randomBytes } from "node:crypto";

let mongo;
let app;
let User;
let Resume;
let Session;

const origin = "http://localhost:5173";

const writeRequest = (req) =>
  req.set("Origin", origin).set("X-CSRF-Token", "resume-app");

before(async () => {
  mongo = await MongoMemoryServer.create();

  process.env.NODE_ENV = "test";

  process.env.MONGODB_URI = mongo.getUri();

  process.env.CLIENT_ORIGINS = origin;

  process.env.AI_ENABLED = "false";

  process.env.JWT_ACCESS_SECRET = randomBytes(64).toString("hex");

  process.env.JWT_REFRESH_SECRET = randomBytes(64).toString("hex");

  process.env.COOKIE_SECURE = "false";

  process.env.COOKIE_SAME_SITE = "lax";

  process.env.RATE_LIMIT_MAX = "1000";

  process.env.TRUST_PROXY_HOPS = "0";

  process.env.AUTH_RATE_LIMIT_MAX = "1000";

  process.env.REFRESH_RATE_LIMIT_MAX = "1000";

  const appModule = await import("../src/app.js");

  app = appModule.default;

  const models = await import("../src/models/index.js");

  User = models.User;
  Resume = models.Resume;
  Session = models.Session;

  await mongoose.connect(mongo.getUri());

  await Promise.all([
    User.createIndexes(),
    Resume.createIndexes(),
    Session.createIndexes(),
  ]);
});

after(async () => {
  try {
    await mongoose.disconnect();
  } finally {
    await mongo?.stop();
  }
});

async function registerAgent(email) {
  const agent = request.agent(app);

  const response = await writeRequest(agent.post("/api/v1/auth/register")).send(
    {
      name: "Test User",
      email,
      password: "ExamplePassword123!",
    },
  );

  assert.equal(response.status, 201);

  return { agent, response };
}

// =====================================
// AUTHENTICATION TESTS
// =====================================

test("registration issues HTTP-only cookies", async () => {
  const { response } = await registerAgent("register@example.com");

  const cookies = response.headers["set-cookie"];

  assert.ok(
    cookies.some(
      (cookie) =>
        cookie.startsWith("resume_access=") && cookie.includes("HttpOnly"),
    ),
  );

  assert.ok(
    cookies.some(
      (cookie) =>
        cookie.startsWith("resume_refresh=") && cookie.includes("HttpOnly"),
    ),
  );

  assert.equal(response.body.data.user.password, undefined);
});

test("duplicate email is rejected", async () => {
  const { agent } = await registerAgent("duplicate@example.com");

  const response = await writeRequest(agent.post("/api/v1/auth/register")).send(
    {
      name: "Duplicate User",
      email: "duplicate@example.com",
      password: "ExamplePassword123!",
    },
  );

  assert.equal(response.status, 409);
});

test("invalid login returns 401", async () => {
  const response = await writeRequest(
    request(app).post("/api/v1/auth/login"),
  ).send({
    email: "unknown@example.com",
    password: "WrongPassword!",
  });

  assert.equal(response.status, 401);
});

test("authenticated user can access profile", async () => {
  const { agent } = await registerAgent("profile@example.com");

  const response = await agent.get("/api/v1/auth/me");

  assert.equal(response.status, 200);

  assert.equal(response.body.data.user.email, "profile@example.com");
});

test("refresh token is rotated", async () => {
  const { agent, response: initial } = await registerAgent(
    "refresh@example.com",
  );

  const response = await writeRequest(agent.post("/api/v1/auth/refresh"));

  assert.equal(response.status, 200);

  const getRefreshCookie = (result) =>
    result.headers["set-cookie"]
      .find((cookie) => cookie.startsWith("resume_refresh="))
      .split(";")[0];

  assert.notEqual(getRefreshCookie(initial), getRefreshCookie(response));
});

test("logout revokes the current session", async () => {
  const { agent } = await registerAgent("logout@example.com");

  const response = await writeRequest(agent.post("/api/v1/auth/logout"));

  assert.equal(response.status, 200);

  const result = await agent.get("/api/v1/auth/me");

  assert.equal(result.status, 401);
});

test("missing CSRF header is rejected", async () => {
  const response = await request(app)
    .post("/api/v1/auth/login")
    .set("Origin", origin)
    .send({
      email: "test@example.com",
      password: "ExamplePassword123!",
    });

  assert.equal(response.status, 403);

  assert.equal(response.body.code, "CSRF_REJECTED");
});

test("register cannot assign admin role", async () => {
  const response = await writeRequest(
    request(app).post("/api/v1/auth/register"),
  ).send({
    name: "Unauthorized Admin",
    email: "admin-test@example.com",
    password: "ExamplePassword123!",
    role: "admin",
  });

  assert.equal(response.status, 400);
});

// =====================================
// RESUME SECURITY TESTS
// =====================================

test("anonymous users cannot access resumes", async () => {
  const response = await request(app).get("/api/v1/resumes");

  assert.equal(response.status, 401);
});

test("authenticated user can create a resume", async () => {
  const { agent } = await registerAgent("creator@example.com");

  const response = await writeRequest(agent.post("/api/v1/resumes")).send({
    title: "Developer Resume",
    template: "developer",
  });

  assert.equal(response.status, 201);

  assert.ok(response.body.data.id);

  assert.equal(response.body.data.revision, 0);
});

test("another user cannot access an owned resume", async () => {
  const { agent: first } = await registerAgent("owner-a@example.com");

  const { agent: second } = await registerAgent("owner-b@example.com");

  const created = await writeRequest(first.post("/api/v1/resumes")).send({
    title: "Private Resume",
  });

  assert.equal(created.status, 201);

  const id = created.body.data.id;

  const result = await second.get(`/api/v1/resumes/${id}`);

  assert.equal(result.status, 404);

  const update = await writeRequest(second.patch(`/api/v1/resumes/${id}`)).send(
    {
      title: "Unauthorized update",
      revision: 0,
    },
  );

  assert.equal(update.status, 404);
});

test("stale resume revision returns 409", async () => {
  const { agent } = await registerAgent("revision@example.com");

  const created = await writeRequest(agent.post("/api/v1/resumes")).send({
    title: "Original Resume",
  });

  const id = created.body.data.id;

  const revision = created.body.data.revision;

  const first = await writeRequest(agent.patch(`/api/v1/resumes/${id}`)).send({
    revision,
    title: "First Update",
  });

  assert.equal(first.status, 200);

  const stale = await writeRequest(agent.patch(`/api/v1/resumes/${id}`)).send({
    revision,
    title: "Stale Update",
  });

  assert.equal(stale.status, 409);
});

test("partial customization preserves other settings", async () => {
  const { agent } = await registerAgent("customization@example.com");

  const created = await writeRequest(agent.post("/api/v1/resumes")).send({
    template: "developer",
  });

  const resume = created.body.data;

  const updated = await writeRequest(
    agent.patch(`/api/v1/resumes/${resume.id}`),
  ).send({
    revision: resume.revision,

    customization: {
      fontSize: 12,
    },
  });

  assert.equal(updated.status, 200);

  assert.equal(updated.body.data.customization.fontSize, 12);

  assert.equal(
    updated.body.data.customization.accentColor,
    resume.customization.accentColor,
  );
});

test("duplicate import does not overwrite remote data", async () => {
  const { agent } = await registerAgent("import@example.com");

  const created = await writeRequest(agent.post("/api/v1/resumes")).send({
    title: "Original Resume",
  });

  const id = created.body.data.id;

  const imported = await writeRequest(
    agent.post("/api/v1/resumes/import"),
  ).send({
    resumes: [
      {
        id,
        title: "Local Duplicate",
      },
    ],
  });

  assert.equal(imported.status, 200);

  assert.equal(imported.body.data.skipped, 1);

  const stored = await agent.get(`/api/v1/resumes/${id}`);

  assert.equal(stored.body.data.title, "Original Resume");
});

test("favorite and duplicate operations work", async () => {
  const { agent } = await registerAgent("favorite@example.com");

  const created = await writeRequest(agent.post("/api/v1/resumes")).send({
    title: "Developer Resume",
  });

  const resume = created.body.data;

  const favorite = await writeRequest(
    agent.patch(`/api/v1/resumes/${resume.id}/favorite`),
  ).send({
    revision: resume.revision,
    isFavorite: true,
  });

  assert.equal(favorite.status, 200);

  assert.equal(favorite.body.data.isFavorite, true);

  const duplicate = await writeRequest(
    agent.post(`/api/v1/resumes/${resume.id}/duplicate`),
  ).send({});

  assert.equal(duplicate.status, 201);

  assert.notEqual(duplicate.body.data.id, resume.id);
});

test("concurrent registration creates only one account", async () => {
  const email = "concurrent-register@example.com";

  const register = () =>
    writeRequest(request(app).post("/api/v1/auth/register")).send({
      name: "Concurrent User",

      email,

      password: "ExamplePassword123!",
    });

  const results = await Promise.all([register(), register()]);

  const statuses = results.map((item) => item.status).sort((a, b) => a - b);

  assert.deepEqual(statuses, [201, 409]);

  const count = await User.countDocuments({
    email,
  });

  assert.equal(count, 1);
});

test(
  "untrusted browser origin is rejected",
  async () => {
    const response =
      await request(app)
        .post("/api/v1/auth/login")
        .set(
          "Origin",
          "https://untrusted.example"
        )
        .set(
          "X-CSRF-Token",
          "resume-app"
        )
        .send({
          email: "test@example.com",

          password: "ExamplePassword123!",
        });

    assert.equal(
      response.status,
      403
    );
  }
);

test(
  "stale account identity cannot create a resume",
  async () => {
    const first = await registerAgent(
      "account-first@example.com"
    );

    const second = await registerAgent(
      "account-second@example.com"
    );

    const firstId =
      first.response.body.data.user.id;

    const result =
      await writeRequest(
        second.agent.post(
          "/api/v1/resumes"
        )
      )
      .set(
        "X-Expected-Account",
        firstId
      )
      .send({
        title: "Wrong Account Resume",
      });

    assert.equal(
      result.status,
      409
    );

    assert.equal(
      result.body.code,
      "ACCOUNT_CHANGED"
    );
  }
);

test(
  "reusing a rotated refresh token revokes the session",
  async () => {
    const { agent, response } =
      await registerAgent(
        "refresh-reuse@example.com"
      );

    const oldRefreshCookie =
      response.headers["set-cookie"]
        .find(cookie =>
          cookie.startsWith(
            "resume_refresh="
          )
        )
        .split(";")[0];

    const rotated =
      await writeRequest(
        agent.post(
          "/api/v1/auth/refresh"
        )
      );

    assert.equal(
      rotated.status,
      200
    );

    const reused =
      await writeRequest(
        request(app).post(
          "/api/v1/auth/refresh"
        )
      )
      .set(
        "Cookie",
        oldRefreshCookie
      );

    assert.equal(
      reused.status,
      401
    );

    const current =
      await agent.get(
        "/api/v1/auth/me"
      );

    assert.equal(
      current.status,
      401
    );
  }
);

test(
  "concurrent updates cannot overwrite the same revision",
  async () => {
    const { agent } =
      await registerAgent(
        "concurrent-resume@example.com"
      );

    const created =
      await writeRequest(
        agent.post("/api/v1/resumes")
      ).send({
        title: "Original Resume",
      });

    assert.equal(created.status, 201);

    const resume =
      created.body.data;

    const update = title =>
      writeRequest(
        agent.patch(
          `/api/v1/resumes/${resume.id}`
        )
      ).send({
        revision: resume.revision,

        title,
      });

    const results =
      await Promise.all([
        update("Update A"),

        update("Update B"),
      ]);

    assert.deepEqual(
      results.map(item => item.status)
        .sort((a, b) => a - b),

      [200, 409]
    );

    const rejected =
      results.find(
        item => item.status === 409
      );

    assert.equal(
      rejected.body.code,
      "VERSION_CONFLICT"
    );
  }
);

test(
  "cloud template selection preserves existing resume content",
  async () => {
    const { agent } =
      await registerAgent(
        "cloud-template@example.com"
      );

    const created =
      await writeRequest(
        agent.post("/api/v1/resumes")
      ).send({
        title: "Developer Resume",

        template: "classic",

        summary:
          "Developer with practical React experience.",

        skills: {
          technical: [
            "React",
            "JavaScript",
          ],
        },
      });

    assert.equal(created.status, 201);

    const resume =
      created.body.data;

    const updated =
      await writeRequest(
        agent.patch(
          `/api/v1/resumes/${resume.id}`
        )
      ).send({
        revision: resume.revision,

        template: "modern",

        customization: {
          accentColor: "#4f46e5",
        },
      });

    assert.equal(updated.status, 200);

    const result =
      updated.body.data;

    assert.equal(
      result.template,
      "modern"
    );

    assert.equal(
      result.summary,
      resume.summary
    );

    assert.deepEqual(
      result.skills,
      resume.skills
    );

    assert.equal(
      result.revision,
      resume.revision + 1
    );
  }
);

test(
  "resume cannot be deleted with a stale revision",
  async () => {
    const { agent } =
      await registerAgent(
        "stale-delete@example.com"
      );

    const created =
      await writeRequest(
        agent.post("/api/v1/resumes")
      ).send({
        title: "Protected Resume",
      });

    const resume =
      created.body.data;

    const updated =
      await writeRequest(
        agent.patch(
          `/api/v1/resumes/${resume.id}`
        )
      ).send({
        revision: resume.revision,

        title: "Updated Resume",
      });

    assert.equal(updated.status, 200);

    const removed =
      await writeRequest(
        agent.delete(
          `/api/v1/resumes/${resume.id}`
        )
      ).send({
        revision: resume.revision,
      });

    assert.equal(removed.status, 409);

    const stored =
      await agent.get(
        `/api/v1/resumes/${resume.id}`
      );

    assert.equal(stored.status, 200);
  }
);

test(
  "resume summary cannot exceed 600 characters",
  async () => {
    const { agent } =
      await registerAgent(
        "summary-limit@example.com"
      );

    const response =
      await writeRequest(
        agent.post("/api/v1/resumes")
      ).send({
        title: "Invalid Summary Resume",

        summary: "A".repeat(601),
      });

    assert.equal(
      response.status,
      400
    );

    assert.equal(
      response.body.code,
      "VALIDATION_ERROR"
    );
  }
);