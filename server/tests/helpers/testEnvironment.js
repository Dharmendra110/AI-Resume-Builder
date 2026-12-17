import { randomBytes, randomUUID } from "node:crypto";

import mongoose from "mongoose";

import { MongoMemoryServer } from "mongodb-memory-server";

export async function createTestEnvironment({
  origin = "http://localhost:5173",
  aiEnabled = false,
} = {}) {
  const databaseName = `resume_test_${randomUUID().replaceAll("-", "")}`;

  const mongo = await MongoMemoryServer.create({
    instance: {
      dbName: databaseName,
    },
  });

  try {
    Object.assign(process.env, {
      NODE_ENV: "test",

      MONGODB_URI: mongo.getUri(),

      CLIENT_ORIGINS: origin,

      JWT_ACCESS_SECRET: randomBytes(64).toString("hex"),

      JWT_REFRESH_SECRET: randomBytes(64).toString("hex"),

      COOKIE_SECURE: "false",

      COOKIE_SAME_SITE: "lax",

      TRUST_PROXY_HOPS: "0",

      AI_ENABLED: String(aiEnabled),

      RATE_LIMIT_MAX: "1000",

      AUTH_RATE_LIMIT_MAX: "1000",

      REFRESH_RATE_LIMIT_MAX: "1000",

      ATS_RATE_LIMIT_MAX: "1000",

      GEMINI_API_KEY: "",

      OLLAMA_API_KEY: "",
    });

    await mongoose.connect(mongo.getUri(), {
      dbName: databaseName,
    });

    const { default: app } = await import("../../src/app.js");

    const models = await import("../../src/models/index.js");

    await Promise.all(
      Object.values(models).map((model) => model.createIndexes()),
    );

    return {
      app,

      models,

      origin,

      mongo,

      writeRequest(request) {
        return request.set("Origin", origin).set("X-CSRF-Token", "resume-app");
      },

      async close() {
        try {
          await mongoose.disconnect();
        } finally {
          await mongo.stop();
        }
      },
    };
  } catch (error) {
    try {
      await mongoose.disconnect();
    } finally {
      await mongo.stop();
    }

    throw error;
  }
}
