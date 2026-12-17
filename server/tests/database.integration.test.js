import { test, before, after } from "node:test";

import assert from "node:assert/strict";

import { randomUUID } from "node:crypto";

import mongoose from "mongoose";

import { MongoMemoryServer } from "mongodb-memory-server";

import {
  User,
  Resume,
  Session,
  AIHistory,
  AIQuota,
} from "../src/models/index.js";

import { hashPassword } from "../src/utils/password.js";

let mongo;

let user;

before(async () => {
  mongo = await MongoMemoryServer.create();

  await mongoose.connect(
    mongo.getUri(),

    {
      dbName: "resume-builder-test",
    },
  );

await Promise.all([
  User.createIndexes(),
  Resume.createIndexes(),
  Session.createIndexes(),
  AIHistory.createIndexes(),
  AIQuota.createIndexes(),
]);

  user = await User.create({
    name: "Test User",

    email: "test@example.com",

    password: await hashPassword("ExamplePassword123!"),
  });
});

after(async () => {
  try {
    await mongoose.disconnect();
  } finally {
    await mongo?.stop();
  }
});

test("user is persisted in database", async () => {
  const stored = await User.findById(user._id);

  assert.equal(
    stored.email,

    "test@example.com",
  );

  assert.equal(
    stored.password,

    undefined,
  );
});

test("duplicate email is rejected", async () => {
  await assert.rejects(
    User.create({
      name: "Duplicate User",

      email: "TEST@example.com",

      password: await hashPassword("AnotherPassword123!"),
    }),

    (error) => error.code === 11000,
  );
});

test("resume can be saved and retrieved", async () => {
  const created = await Resume.create({
    userId: user._id,

    title: "Developer Resume",

    template: "developer",
  });

  const stored = await Resume.findOne({
    clientId: created.clientId,

    userId: user._id,
  });

  assert.equal(
    stored.title,

    "Developer Resume",
  );
});

test("duplicate resume UUID for same owner is rejected", async () => {
  const clientId = randomUUID();

  await Resume.create({
    userId: user._id,

    clientId,

    title: "First Resume",
  });

  await assert.rejects(
    Resume.create({
      userId: user._id,

      clientId,

      title: "Duplicate Resume",
    }),

    (error) => error.code === 11000,
  );
});

test("resume owner can be populated", async () => {
  const resume = await Resume.create({
    userId: user._id,
  });

  const populated = await Resume.findById(resume._id).populate(
    "userId",
    "name email",
  );

  assert.equal(
    populated.userId.name,

    "Test User",
  );
});

test("stale document save detects version conflict", async () => {
  const created = await Resume.create({
    userId: user._id,
  });

  const first = await Resume.findById(created._id);

  const second = await Resume.findById(created._id);

  first.title = "Updated in first editor";

  await first.save();

  second.title = "Updated in second editor";

  await assert.rejects(
    second.save(),

    {
      name: "VersionError",
    },
  );
});

test("AI history TTL index exists", async () => {
  const indexes = await AIHistory.collection.indexes();

  const ttlIndex = indexes.find((index) => index.name === "expire_ai_history");

  assert.ok(ttlIndex);

  assert.equal(
    ttlIndex.expireAfterSeconds,

    0,
  );
});
