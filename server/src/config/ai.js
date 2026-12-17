import { env } from "./env.js";

export const aiConfig = Object.freeze({
  enabled: env.AI_ENABLED,

  providerOrder: env.AI_PROVIDER_ORDER,

  // Timeout configuration

  timeoutMs: env.AI_TIMEOUT_MS,

  attemptTimeoutMs: env.AI_ATTEMPT_TIMEOUT_MS,

  minAttemptMs: env.AI_MIN_ATTEMPT_MS,

  // Retry configuration

  maxAttempts: env.AI_MAX_ATTEMPTS,

  retriesPerModel: env.AI_RETRIES_PER_MODEL,

  retryBaseMs: env.AI_RETRY_BASE_MS,

  retryMaxMs: env.AI_RETRY_MAX_MS,

  // Concurrency

  maxConcurrent: env.AI_MAX_CONCURRENT,

  maxQueue: env.AI_MAX_QUEUE,

  // Circuit breakers

  failureThreshold: env.AI_CIRCUIT_FAILURE_THRESHOLD,

  cooldownMs: env.AI_CIRCUIT_COOLDOWN_MS,

  // Model and provider cooldown

  modelRateLimitCooldownMs: env.AI_MODEL_RATE_LIMIT_COOLDOWN_MS,

  modelNotFoundCooldownMs: env.AI_MODEL_NOT_FOUND_COOLDOWN_MS,

  providerCooldownMs: env.AI_PROVIDER_COOLDOWN_MS,

  // Discovery

  discoveryCacheMs: env.AI_DISCOVERY_CACHE_MS,

  discoveryTimeoutMs: env.AI_DISCOVERY_TIMEOUT_MS,

  // Usage

  dailyUserLimit: env.AI_DAILY_USER_LIMIT,

  maxOutputTokens: env.AI_MAX_OUTPUT_TOKENS,
});
