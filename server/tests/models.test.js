import test from "node:test";

import assert from "node:assert/strict";

import { randomUUID } from "node:crypto";

import mongoose from "mongoose";

import { User, Resume, AIHistory } from "../src/models/index.js";

import { hashPassword, comparePassword } from "../src/utils/password.js";

import { createSampleResume } from "../src/seeds/sampleResume.js";

import {
  mapClientResumeToCreate,
  mapResumeUpdate,
} from "../src/mappers/resumeMapper.js";

const userId = new mongoose.Types.ObjectId();

function createResumeDocument(overrides = {}) {
  return new Resume({
    userId,

    ...overrides,
  });
}

// ===================================
// USER TESTS
// ===================================

test("user email is normalized", () => {
  const user = new User({
    name: "Alex Morgan",

    email: " ALEX@EXAMPLE.COM ",
  });

  assert.equal(user.email, "alex@example.com");
});

test("plain text password is rejected", async () => {
  const user = new User({
    name: "Alex Morgan",

    email: "alex@example.com",

    password: "plainPassword123",
  });

  await assert.rejects(
    user.validate(),

    {
      name: "ValidationError",
    },
  );
});

test("password hashing and comparison works", async () => {
  const password = "ExamplePassword123!";

  const hash = await hashPassword(password);

  assert.notEqual(hash, password);

  assert.equal(
    await comparePassword(password, hash),

    true,
  );

  assert.equal(
    await comparePassword("wrongPassword", hash),

    false,
  );
});

test("password is removed from JSON", async () => {
  const user = new User({
    name: "Alex Morgan",

    email: "alex@example.com",

    password: await hashPassword("ExamplePassword123!"),
  });

  const result = user.toJSON();

  assert.equal(
    result.password,

    undefined,
  );

  assert.equal(result.initials, "AM");
});

// ===================================
// RESUME TESTS
// ===================================

test("blank draft is valid", async () => {
  const resume = createResumeDocument();

  await resume.validate();

  assert.equal(resume.personalInfo.fullName, "");

  assert.equal(resume.education.length, 0);
});

test("resume requires owner", async () => {
  const resume = new Resume();

  await assert.rejects(
    resume.validate(),

    {
      name: "ValidationError",
    },
  );
});

test("all nine sections exist", () => {
  const resume = createResumeDocument();

  assert.equal(resume.sectionOrder.length, 9);

  assert.equal(resume.sectionOrder[0], "personalInfo");
});

test("experienced resume gets correct section order", () => {
  const resume = createResumeDocument({
    resumeType: "experienced",
  });

  assert.equal(
    resume.sectionOrder[2],

    "experience",
  );
});

test("invalid template is rejected", async () => {
  const resume = createResumeDocument({
    template: "unknown-template",
  });

  await assert.rejects(resume.validate());
});

test("developer template receives default accent", () => {
  const resume = createResumeDocument({
    template: "developer",
  });

  assert.equal(
    resume.customization.accentColor,

    "#0369a1",
  );
});

test("invalid font size is rejected", async () => {
  const resume = createResumeDocument();

  resume.customization.fontSize = 50;

  await assert.rejects(resume.validate());
});

test("invalid font increment is rejected", async () => {
  const resume = createResumeDocument();

  resume.customization.fontSize = 10.7;

  await assert.rejects(resume.validate());
});

test("personal information cannot be hidden", async () => {
  const resume = createResumeDocument({
    hiddenSections: ["personalInfo"],
  });

  await assert.rejects(resume.validate());
});

test("duplicate section order is rejected", async () => {
  const resume = createResumeDocument();

  resume.sectionOrder[2] = resume.sectionOrder[1];

  await assert.rejects(resume.validate());
});

test("duplicate skills are rejected", async () => {
  const resume = createResumeDocument({
    skills: {
      technical: ["React", "react"],
    },
  });

  await assert.rejects(resume.validate());
});

test("unsafe URL is rejected", async () => {
  const resume = createResumeDocument({
    personalInfo: {
      portfolioUrl: "javascript:alert(1)",
    },
  });

  await assert.rejects(resume.validate());
});

test("fake GitHub hostname is rejected", async () => {
  const resume = createResumeDocument({
    personalInfo: {
      githubUrl: "https://fakegithub.com/example",
    },
  });

  await assert.rejects(resume.validate());
});

test("education end date cannot precede start date", async () => {
  const resume = createResumeDocument({
    education: [
      {
        institution: "College",

        startDate: "2025-01",

        endDate: "2024-01",
      },
    ],
  });

  await assert.rejects(resume.validate());
});

test("current experience must not have end date", async () => {
  const resume = createResumeDocument({
    experience: [
      {
        company: "Example Company",

        startDate: "2026-01",

        endDate: "2026-04",

        isCurrent: true,
      },
    ],
  });

  await assert.rejects(resume.validate());
});

test("duplicate education IDs are rejected", async () => {
  const id = randomUUID();

  const resume = createResumeDocument({
    education: [
      {
        id,
        institution: "College A",
      },
      {
        id,
        institution: "College B",
      },
    ],
  });

  await assert.rejects(resume.validate());
});

test("sample resume passes validation", async () => {
  const resume = new Resume(
    mapClientResumeToCreate(
      createSampleResume(),

      userId,
    ),
  );

  await resume.validate();

  assert.ok(resume.totalSkills > 0);
});

// ===================================
// MAPPER TESTS
// ===================================

test("resume JSON preserves frontend UUID", () => {
  const id = randomUUID();

  const resume = createResumeDocument({
    clientId: id,
  });

  const result = resume.toJSON();

  assert.equal(result.id, id);

  assert.equal(result.serverId, String(resume._id));

  assert.equal(result.userId, undefined);

  assert.equal(result._id, undefined);
});

test("mapper ignores client-supplied ownership", () => {
  const data = mapClientResumeToCreate(
    {
      id: randomUUID(),

      title: "My Resume",

      userId: "untrusted-user-id",
    },

    userId,
  );

  assert.equal(data.userId, userId);
});

test("update mapper excludes protected fields", () => {
  const result = mapResumeUpdate({
    title: "Updated Resume",

    userId: "another-user",

    schemaVersion: 999,

    __v: 100,
  });

  assert.deepEqual(
    result,

    {
      title: "Updated Resume",
    },
  );
});

// ===================================
// AI HISTORY TESTS
// ===================================

test("pending history is valid", async () => {
  const history = new AIHistory({
    userId,

    requestId: randomUUID(),

    task: "improve_text",
  });

  await history.validate();

  assert.equal(history.status, "pending");
});

test("successful AI history requires provider", async () => {
  const history = new AIHistory({
    userId,

    requestId: randomUUID(),

    task: "improve_text",

    status: "success",
  });

  await assert.rejects(history.validate());
});

test("failed AI history requires error code", async () => {
  const history = new AIHistory({
    userId,

    requestId: randomUUID(),

    task: "improve_text",

    status: "failed",
  });

  await assert.rejects(history.validate());
});

test("unknown token usage remains null", () => {
  const history = new AIHistory({
    userId,

    requestId: randomUUID(),

    task: "improve_text",
  });

  assert.equal(
    history.usage.totalTokens,

    null,
  );
});

