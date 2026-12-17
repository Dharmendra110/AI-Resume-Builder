import test from "node:test";

import assert from "node:assert/strict";

import {
  setTimeout as sleep,
} from "node:timers/promises";

import { z } from "zod";


// Environment must be configured
// before importing the engine.

process.env.NODE_ENV = "test";

process.env.MONGODB_URI =
  "mongodb://127.0.0.1:27017/resume-test";

process.env.JWT_ACCESS_SECRET =
  "a".repeat(64);

process.env.JWT_REFRESH_SECRET =
  "b".repeat(64);

process.env.COOKIE_SECURE = "false";

process.env.COOKIE_SAME_SITE = "lax";

process.env.AI_ENABLED = "false";

const {
  createAIEngine,
} = await import(
  "../src/services/ai/aiService.js"
);

const {
  AIProviderError,
} = await import(
  "../src/services/ai/core/AIProviderError.js"
);

const config = {
  timeoutMs: 2000,

  attemptTimeoutMs: 500,

  maxAttempts: 5,

  retriesPerModel: 1,

  retryBaseMs: 1,

  retryMaxMs: 2,

  maxConcurrent: 2,

  maxQueue: 5,

  failureThreshold: 3,

  cooldownMs: 1000,

  maxOutputTokens: 1000,
};

const schema = z.object({
  text: z.string(),
});

function mockProvider(
  name,
  generate
) {
  return {
    name,

    models: ["mock-model"],

    generate,

    async listModels() {
      return ["mock-model"];
    },
  };
}

function successfulProvider(name) {
  return mockProvider(
    name,

    async ({ model }) => ({
      provider: name,

      model,

      text: '{"text":"Improved resume content"}',

      usage: {
        inputTokens: 10,
        outputTokens: 5,
        totalTokens: 15,
      },
    })
  );
}


// ====================================
// 1. PRIMARY SUCCESS
// ====================================

test(
  "primary provider returns valid output",
  async () => {
    const engine = createAIEngine({
      config,

      providers: [
        successfulProvider("gemini"),
      ],
    });

    const result =
      await engine.generate({
        prompt: "Improve resume",
        schema,
      });

    assert.equal(
      result.provider,
      "gemini"
    );

    assert.equal(
      result.attempts,
      1
    );

    assert.equal(
      result.fallbackUsed,
      false
    );
  }
);


// ====================================
// 2. QUOTA FALLBACK
// ====================================

test(
  "Gemini quota failure triggers Ollama fallback",
  async () => {
    const gemini = mockProvider(
      "gemini",

      async () => {
        throw new AIProviderError(
          "AI_PROVIDER_RATE_LIMITED",
          {
            status: 503,
            countsAsFailure: true,
          }
        );
      }
    );

    const engine = createAIEngine({
      config,

      providers: [
        gemini,

        successfulProvider(
          "ollama-local"
        ),
      ],
    });

    const result =
      await engine.generate({
        prompt: "Improve text",
        schema,
      });

    assert.equal(
      result.provider,
      "ollama-local"
    );

    assert.equal(
      result.attempts,
      2
    );

    assert.equal(
      result.fallbackUsed,
      true
    );
  }
);


// ====================================
// 3. INVALID JSON FALLBACK
// ====================================

test(
  "invalid primary JSON triggers fallback",
  async () => {
    const engine = createAIEngine({
      config,

      providers: [
        mockProvider(
          "gemini",

          async () => ({
            provider: "gemini",

            model: "mock-model",

            text: "This is not JSON",
          })
        ),

        successfulProvider(
          "ollama-local"
        ),
      ],
    });

    const result =
      await engine.generate({
        prompt: "Improve text",
        schema,
      });

    assert.equal(
      result.provider,
      "ollama-local"
    );
  }
);


// ====================================
// 4. RETRY
// ====================================

test(
  "temporary provider error is retried",
  async () => {
    let calls = 0;

    const provider =
      mockProvider(
        "gemini",

        async ({ model }) => {
          calls++;

          if (calls === 1) {
            throw new AIProviderError(
              "AI_PROVIDER_UNAVAILABLE",
              {
                retryable: true,

                countsAsFailure: true,
              }
            );
          }

          return {
            provider: "gemini",

            model,

            text: '{"text":"Success"}',
          };
        }
      );

    const engine =
      createAIEngine({
        config,
        providers: [provider],
      });

    const result =
      await engine.generate({
        prompt: "Improve text",
        schema,
      });

    assert.equal(calls, 2);

    assert.equal(
      result.data.text,
      "Success"
    );
  }
);


// ====================================
// 5. TIMEOUT FALLBACK
// ====================================

test(
  "attempt timeout triggers fallback",
  async () => {
    const slowProvider =
      mockProvider(
        "gemini",

        async ({ signal }) => {
          await sleep(
            1000,
            undefined,
            { signal }
          );
        }
      );

    const engine = createAIEngine({
      config: {
        ...config,

        attemptTimeoutMs: 30,
      },

      providers: [
        slowProvider,

        successfulProvider(
          "ollama-local"
        ),
      ],
    });

    const result =
      await engine.generate({
        prompt: "Improve text",
        schema,
      });

    assert.equal(
      result.provider,
      "ollama-local"
    );
  }
);


// ====================================
// 6. CANCELLATION
// ====================================

test(
  "cancelled request does not trigger fallback",
  async () => {
    const controller =
      new AbortController();

    let fallbackCalls = 0;

    const engine = createAIEngine({
      config,

      providers: [
        mockProvider(
          "gemini",

          async ({ signal }) => {
            await sleep(
              1000,
              undefined,
              { signal }
            );
          }
        ),

        mockProvider(
          "ollama-local",

          async () => {
            fallbackCalls++;
          }
        ),
      ],
    });

    const pending =
      engine.generate({
        prompt: "Improve text",

        schema,

        signal:
          controller.signal,
      });

    controller.abort();

    await assert.rejects(
      pending,

      {
        code: "AI_CANCELLED",
      }
    );

    assert.equal(
      fallbackCalls,
      0
    );
  }
);


// ====================================
// 7. BLOCKED CONTENT
// ====================================

test(
  "blocked requests are not rerouted",
  async () => {
    let fallbackCalls = 0;

    const engine = createAIEngine({
      config,

      providers: [
        mockProvider(
          "gemini",

          async () => {
            throw new AIProviderError(
              "AI_CONTENT_BLOCKED",
              {
                status: 422,

                fallback: false,
              }
            );
          }
        ),

        mockProvider(
          "ollama-local",

          async () => {
            fallbackCalls++;
          }
        ),
      ],
    });

    await assert.rejects(
      engine.generate({
        prompt: "Test request",
        schema,
      }),

      {
        code: "AI_CONTENT_BLOCKED",
      }
    );

    assert.equal(
      fallbackCalls,
      0
    );
  }
);


// ====================================
// 8. MODEL FALLBACK
// ====================================

test(
  "missing model triggers next model",
  async () => {
    const provider = {
      name: "gemini",

      models: [
        "missing-model",
        "available-model",
      ],

      async generate({ model }) {
        if (
          model === "missing-model"
        ) {
          throw new AIProviderError(
            "AI_MODEL_NOT_FOUND"
          );
        }

        return {
          provider: "gemini",

          model,

          text: '{"text":"Success"}',
        };
      },
    };

    const engine = createAIEngine({
      config,
      providers: [provider],
    });

    const result =
      await engine.generate({
        prompt: "Improve text",
        schema,
      });

    assert.equal(
      result.model,
      "available-model"
    );

    assert.equal(
      result.attempts,
      2
    );
  }
);