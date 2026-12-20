import test from "node:test";
import assert from "node:assert/strict";
import { z } from "zod";

Object.assign(process.env, {
  NODE_ENV: "test",
  MONGODB_URI: "mongodb://127.0.0.1:27017/resume_unused",
  JWT_ACCESS_SECRET: "a".repeat(64), JWT_REFRESH_SECRET: "b".repeat(64),
  AI_ENABLED: "false",
  CLIENT_ORIGINS: "http://127.0.0.1:4173",
  COOKIE_SECURE: "false", COOKIE_SAME_SITE: "lax", TRUST_PROXY_HOPS: "0",
});
const { createAIEngine } = await import("../src/services/ai/aiService.js");

test("slow Gemini leaves a bounded time slice for Ollama; quota reserved once", async () => {
  const calls = [];
  let quota = 0;
  const engine = createAIEngine({
    providers: [
      { name: "gemini", models: ["g1"], async generate({ signal }) {
        calls.push("gemini");
        await new Promise((resolve, reject) => {
          const timer = setTimeout(resolve, 3000);
          signal.addEventListener("abort", () => { clearTimeout(timer); reject(signal.reason); }, { once: true });
        });
        throw new Error("Unexpected completion");
      } },
      { name: "ollama-cloud", models: ["o1"], async generate() {
        calls.push("ollama-cloud");
        return { provider: "ollama-cloud", model: "o1", text: '{"text":"ok"}', usage: {} };
      } },
    ],
    config: {
      timeoutMs: 1200, attemptTimeoutMs: 1100, minAttemptMs: 200,
      maxAttempts: 2, retriesPerModel: 0, retryBaseMs: 1, retryMaxMs: 2,
      maxConcurrent: 1, maxQueue: 1, failureThreshold: 3, cooldownMs: 1000,
      maxOutputTokens: 100,
    },
  });
  const result = await engine.generate({
    prompt: "Synthetic only", schema: z.object({ text: z.string() }),
    onAccepted: () => { quota++; },
  });
  assert.equal(result.data.text, "ok");
  assert.deepEqual(calls, ["gemini", "ollama-cloud"]);
  assert.equal(quota, 1);
  assert.equal(result.attempts, 2);
  assert.ok(result.trace.every((row) => row.durationMs >= 0));
});
