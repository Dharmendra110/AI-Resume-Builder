import {
  test,
  before,
  after,
} from "node:test";

import assert from "node:assert/strict";

import mongoose from "mongoose";

import {
  MongoMemoryServer,
} from "mongodb-memory-server";

let mongo;

let reserveAIQuota;

let getAIQuota;

before(async () => {
  mongo =
    await MongoMemoryServer.create();

  process.env.NODE_ENV = "test";

  process.env.MONGODB_URI =
    mongo.getUri();

  process.env.JWT_ACCESS_SECRET =
    "a".repeat(64);

  process.env.JWT_REFRESH_SECRET =
    "b".repeat(64);

  process.env.COOKIE_SECURE =
    "false";

  process.env.COOKIE_SAME_SITE =
    "lax";

  process.env.AI_ENABLED = "false";

  process.env.AI_DAILY_USER_LIMIT = "3";

  const quotaService =
    await import(
      "../src/services/ai/aiQuotaService.js"
    );

  reserveAIQuota =
    quotaService.reserveAIQuota;

  getAIQuota =
    quotaService.getAIQuota;

  const {
    default: AIQuota,
  } = await import(
    "../src/models/AIQuota.js"
  );

  await mongoose.connect(
    mongo.getUri()
  );

  await AIQuota.createIndexes();
});

after(async () => {
  try {
    await mongoose.disconnect();

  } finally {
    await mongo?.stop();
  }
});

test(
  "concurrent requests cannot exceed daily quota",
  async () => {
    const userId =
      new mongoose.Types.ObjectId();

    const results =
      await Promise.allSettled(
        Array.from(
          { length: 10 },

          () =>
            reserveAIQuota(userId)
        )
      );

    const accepted =
      results.filter(
        result =>
          result.status === "fulfilled"
      );

    const rejected =
      results.filter(
        result =>
          result.status === "rejected"
      );

    assert.equal(
      accepted.length,
      3
    );

    assert.equal(
      rejected.length,
      7
    );

    assert.ok(
      rejected.every(
        result =>
          result.reason.code ===
            "AI_QUOTA_EXCEEDED"
      )
    );

    const quota =
      await getAIQuota(userId);

    assert.equal(quota.used, 3);

    assert.equal(
      quota.remaining,
      0
    );
  }
);