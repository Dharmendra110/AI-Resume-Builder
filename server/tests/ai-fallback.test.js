import test from "node:test";

import assert from "node:assert/strict";

import { z } from "zod";

import AIProviderError from "../src/services/ai/core/AIProviderError.js";

// ==========================================
// ISOLATED TEST ENVIRONMENT
// ==========================================

process.env.NODE_ENV = "test";

process.env.MONGODB_URI = "mongodb://127.0.0.1:27017/resume-test";

process.env.JWT_ACCESS_SECRET = "a".repeat(64);

process.env.JWT_REFRESH_SECRET = "b".repeat(64);

process.env.COOKIE_SECURE = "false";

process.env.COOKIE_SAME_SITE = "lax";

process.env.CLIENT_ORIGINS = "http://localhost:5173";

process.env.AI_ENABLED = "false";

process.env.AI_PROVIDER_ORDER = "gemini,ollama-local";

// ==========================================
// IMPORT EXISTING AI ENGINE
// ==========================================

const { createAIEngine } = await import("../src/services/ai/aiService.js");

// ==========================================
// RESPONSE SCHEMA
// ==========================================

const schema = z
  .object({
    text: z.string().min(1),
  })
  .strict();

// ==========================================
// ENGINE CONFIGURATION
// ==========================================

const config = {
  timeoutMs: 3000,

  attemptTimeoutMs: 500,

  minAttemptMs: 20,

  maxAttempts: 8,

  retriesPerModel: 0,

  retryBaseMs: 1,

  retryMaxMs: 2,

  maxConcurrent: 2,

  maxQueue: 5,

  failureThreshold: 3,

  cooldownMs: 1000,

  modelRateLimitCooldownMs: 1000,

  modelNotFoundCooldownMs: 1000,

  providerCooldownMs: 1000,

  maxOutputTokens: 1000,

  allowProviderOverride: false,
};

// ==========================================
// MOCK PROVIDER
// ==========================================

function mockProvider(name, models, generate) {
  return {
    name,

    models,

    generate,

    async listModels() {
      return models;
    },
  };
}

// ==========================================
// SUCCESSFUL RESPONSE
// ==========================================

function success(provider, model) {
  return {
    provider,

    model,

    text: '{"text":"Valid response"}',

    usage: {
      inputTokens: 100,

      outputTokens: 20,

      totalTokens: 120,
    },
  };
}

// ==========================================
// GENERATION HELPER
// ==========================================

function generate(engine, extra = {}) {
  return engine.generate({
    prompt: "Improve resume text",

    schema,

    ...extra,
  });
}

// ==========================================
// TEST 1 — PRIMARY MODEL SUCCESS
// ==========================================

test("first Gemini model returns valid response", async () => {
  const engine = createAIEngine({
    providers: [
      mockProvider(
        "gemini",

        ["g1", "g2"],

        async ({ model }) => success("gemini", model),
      ),
    ],

    config,
  });

  const result = await generate(engine);

  assert.equal(result.provider, "gemini");

  assert.equal(result.model, "g1");

  assert.equal(result.attempts, 1);

  assert.equal(result.fallbackUsed, false);
});

// ==========================================
// TEST 2 — GEMINI MODEL FALLBACK
// ==========================================

test("missing Gemini model tries next Gemini model", async () => {
  const calls = [];

  const engine = createAIEngine({
    providers: [
      mockProvider(
        "gemini",

        ["g1", "g2"],

        async ({ model }) => {
          calls.push(model);

          if (model === "g1") {
            throw new AIProviderError("AI_MODEL_NOT_FOUND");
          }

          return success("gemini", model);
        },
      ),
    ],

    config,
  });

  const result = await generate(engine);

  assert.deepEqual(calls, ["g1", "g2"]);

  assert.equal(result.model, "g2");

  assert.equal(result.attempts, 2);

  assert.equal(result.fallbackUsed, true);
});

// ==========================================
// TEST 3 — FULL FALLBACK ORDER
// ==========================================

test("fallback follows Gemini and Ollama order", async () => {
  const calls = [];

  const fail = async ({ model }) => {
    calls.push(model);

    throw new AIProviderError("AI_MODEL_NOT_FOUND");
  };

  const engine = createAIEngine({
    providers: [
      mockProvider("gemini", ["g1", "g2", "g3"], fail),

      mockProvider("ollama-local", ["o1"], fail),

      mockProvider(
        "ollama-cloud",

        ["o2"],

        async ({ model }) => {
          calls.push(model);

          return success("ollama-cloud", model);
        },
      ),
    ],

    config,
  });

  const result = await generate(engine);

  assert.deepEqual(calls, ["g1", "g2", "g3", "o1", "o2"]);

  assert.equal(result.provider, "ollama-cloud");

  assert.equal(result.attempts, 5);

  assert.equal(result.fallbackUsed, true);
});

// ==========================================
// TEST 4 — INVALID JSON FALLBACK
// ==========================================

test("invalid JSON tries the next model", async () => {
  const engine = createAIEngine({
    providers: [
      mockProvider(
        "gemini",

        ["g1", "g2"],

        async ({ model }) => {
          if (model === "g1") {
            return {
              provider: "gemini",

              model,

              text: "{invalid-json",
            };
          }

          return success("gemini", model);
        },
      ),
    ],

    config,
  });

  const result = await generate(engine);

  assert.equal(result.model, "g2");

  assert.equal(result.attempts, 2);
});

// ==========================================
// TEST 5 — USER QUOTA
// ==========================================

test("multiple model attempts reserve quota only once", async () => {
  let accepted = 0;

  const engine = createAIEngine({
    providers: [
      mockProvider(
        "gemini",

        ["g1", "g2", "g3"],

        async ({ model }) => {
          if (model !== "g3") {
            throw new AIProviderError("AI_MODEL_NOT_FOUND");
          }

          return success("gemini", model);
        },
      ),
    ],

    config,
  });

  const result = await generate(
    engine,

    {
      onAccepted: async () => {
        accepted++;
      },
    },
  );

  assert.equal(result.attempts, 3);

  assert.equal(accepted, 1);
});

// ==========================================
// TEST 6 — CANCELLATION
// ==========================================

test("cancelled request stops fallback", async () => {
  const controller = new AbortController();

  const calls = [];

  const engine = createAIEngine({
    providers: [
      mockProvider(
        "gemini",

        ["g1", "g2"],

        async ({ model, signal }) => {
          calls.push(model);

          controller.abort();

          signal.throwIfAborted();

          return success("gemini", model);
        },
      ),
    ],

    config,
  });

  await assert.rejects(
    generate(engine, {
      signal: controller.signal,
    }),

    {
      code: "AI_CANCELLED",
    },
  );

  assert.deepEqual(calls, ["g1"]);

  assert.equal(
    engine.getHealth().concurrency.active,

    0,
  );
});

// ==========================================
// TEST 7 — MODEL-SPECIFIC RATE LIMIT
// ==========================================

test("Gemini model-level 429 tries next Gemini model", async () => {
  const calls = [];

  const engine = createAIEngine({
    providers: [
      mockProvider(
        "gemini",

        ["g1", "g2"],

        async ({ model }) => {
          calls.push(model);

          if (model === "g1") {
            throw new AIProviderError(
              "AI_PROVIDER_RATE_LIMITED",

              {
                status: 503,
                scope: "model",
              },
            );
          }

          return success("gemini", model);
        },
      ),

      mockProvider(
        "ollama-local",

        ["o1"],

        async ({ model }) => {
          calls.push(model);

          return success("ollama-local", model);
        },
      ),
    ],

    config,
  });

  const result = await generate(engine);

  assert.deepEqual(calls, ["g1", "g2"]);

  assert.equal(result.provider, "gemini");

  assert.equal(result.model, "g2");
});

test("rate-limited Gemini model is skipped on subsequent requests", async () => {
  const calls = [];

  const engine = createAIEngine({
    providers: [
      mockProvider(
        "gemini",
        ["g1", "g2"],

        async ({ model }) => {
          calls.push(model);

          if (model === "g1") {
            throw new AIProviderError("AI_PROVIDER_RATE_LIMITED", {
              status: 503,
              scope: "model",
            });
          }

          return success("gemini", model);
        },
      ),
    ],

    config,
  });

  await generate(engine);

  await generate(engine);

  assert.deepEqual(calls, ["g1", "g2", "g2"]);
});

test("provider-level failure skips remaining Gemini models", async () => {
  const calls = [];

  const engine = createAIEngine({
    providers: [
      mockProvider(
        "gemini",
        ["g1", "g2", "g3"],

        async ({ model }) => {
          calls.push(model);

          throw new AIProviderError("AI_CONFIGURATION_ERROR", {
            status: 503,
            scope: "provider",
          });
        },
      ),

      mockProvider(
        "ollama-local",
        ["o1"],

        async ({ model }) => {
          calls.push(model);

          return success("ollama-local", model);
        },
      ),
    ],

    config,
  });

  const result = await generate(engine);

  assert.deepEqual(calls, ["g1", "o1"]);

  assert.equal(result.provider, "ollama-local");
});
