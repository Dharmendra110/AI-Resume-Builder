import { performance } from "node:perf_hooks";
import { recordAIAttempt } from "../../performance/aiMetrics.js";
import { getAttemptBudget } from "./core/attemptBudget.js";
import { aiConfig } from "../../config/ai.js";

import ApiError from "../../utils/ApiError.js";

import logger from "../../utils/logger.js";

import { getProviders } from "./providerRegistry.js";

import AIProviderError, {
  normalizeProviderError,
} from "./core/AIProviderError.js";

import { CircuitBreaker } from "./core/circuitBreaker.js";

import { ConcurrencyManager } from "./core/concurrencyManager.js";

import { waitBeforeRetry } from "./core/retry.js";

import { parseStructuredResponse } from "./core/responseParser.js";

import { ModelCooldown, getModelKey } from "./core/modelCooldown.js";

export function createAIEngine({ providers, config, log = () => {} }) {
  const modelCooldown = new ModelCooldown();

  const providerCooldown = new ModelCooldown();

  // Existing circuits and concurrency code
  const circuits = new Map(
    providers.map((provider) => [
      provider.name,

      new CircuitBreaker({
        threshold: config.failureThreshold,

        cooldownMs: config.cooldownMs,
      }),
    ]),
  );

  const concurrency = new ConcurrencyManager({
    maxConcurrent: config.maxConcurrent,

    maxQueue: config.maxQueue,
  });

  function checkCancellation(clientSignal, deadlineSignal) {
    if (clientSignal?.aborted) {
      throw new ApiError(499, "AI request cancelled.", [], "AI_CANCELLED");
    }

    if (deadlineSignal.aborted) {
      throw new ApiError(504, "AI request timed out.", [], "AI_TIMEOUT");
    }
  }

  async function generate({
    prompt,
    systemInstruction,
    schema,
    jsonSchema,
    signal: clientSignal,
    providerPreference = "auto",
    onAccepted,
  }) {
    if (!providers.length) {
      throw new ApiError(
        503,
        "No AI provider is enabled.",
        [],
        "AI_UNAVAILABLE",
      );
    }

    // Overall deadline includes time
    // spent waiting in the queue.

    const deadlineSignal = AbortSignal.timeout(config.timeoutMs);

    const signal = AbortSignal.any(
      [clientSignal, deadlineSignal].filter(Boolean),
    );

    const startTime = Date.now();
    const deadlineAt = performance.now() + config.timeoutMs;

    try {
      return await concurrency.run(
        async () => {
          checkCancellation(clientSignal, deadlineSignal);

          // Reserve the user's quota only
          // when a queued job starts.

          await onAccepted?.();

          checkCancellation(clientSignal, deadlineSignal);

          let orderedProviders = [...providers];

          if (providerPreference !== "auto") {
            const preferred = providers.find(
              (provider) => provider.name === providerPreference,
            );

            if (!preferred) {
              throw new ApiError(
                400,
                "Requested AI provider is not enabled.",
                [],
                "INVALID_AI_PROVIDER",
              );
            }

            orderedProviders = [
              preferred,

              ...providers.filter((provider) => provider !== preferred),
            ];
          }

          let attempts = 0;

          let lastError = null;

          const trace = [];

          providerLoop: for (
            let providerIndex = 0;
            providerIndex < orderedProviders.length;
            providerIndex++
          ) {
            const provider = orderedProviders[providerIndex];

            const circuit = circuits.get(provider.name);

            if (providerCooldown.isBlocked(provider.name)) {
              continue providerLoop;
            }

            // Reserve attempt slots for
            // remaining providers where possible.

            const remainingProviders =
              orderedProviders.length - providerIndex - 1;

            const providerBudget = Math.max(
              1,

              config.maxAttempts - attempts - remainingProviders,
            );

            const attemptLimit = Math.min(
              config.maxAttempts,

              attempts + providerBudget,
            );

            for (const model of provider.models) {
              const modelKey = getModelKey(provider.name, model);

              if (modelCooldown.isBlocked(modelKey)) {
                continue;
              }

              for (let retry = 0; retry <= config.retriesPerModel; retry++) {
                checkCancellation(clientSignal, deadlineSignal);

                if (attempts >= config.maxAttempts) {
                  break providerLoop;
                }

                if (attempts >= attemptLimit) {
                  continue providerLoop;
                }

                const availableMs = getAttemptBudget({
                  remainingMs: deadlineAt - performance.now(),
                  attemptTimeoutMs: config.attemptTimeoutMs,
                  minAttemptMs: config.minAttemptMs,
                  remainingProviders,
                });

                if (availableMs === 0) {
                  throw new ApiError(
                    504,
                    "AI request timed out.",
                    [],
                    "AI_TIMEOUT",
                  );
                }

                const settle = circuit.acquire();

                if (!settle) {
                  lastError = new AIProviderError("AI_CIRCUIT_OPEN", {
                    status: 503,
                  });

                  continue providerLoop;
                }

                attempts++;

                const attemptSignal = AbortSignal.timeout(availableMs);
                const attemptStarted = performance.now();

                const combinedSignal = AbortSignal.any([signal, attemptSignal]);

                try {
                  const output = await provider.generate({
                    model,
                    prompt,
                    jsonSchema,
                    systemInstruction,

                    signal: combinedSignal,

                    maxOutputTokens: config.maxOutputTokens,
                  });

                  combinedSignal.throwIfAborted();

                  const data = schema
                    ? parseStructuredResponse(output.text, schema)
                    : output.text;

                  settle("success");
                  recordAIAttempt(
                    provider.name,
                    "success",
                    performance.now() - attemptStarted,
                  );

                  trace.push({
                    provider: provider.name,

                    model,
                    status: "success",
                    durationMs: Math.round(performance.now() - attemptStarted),
                  });

                  return {
                    data,

                    provider: output.provider,

                    model: output.model,

                    usage: output.usage,

                    attempts,

                    fallbackUsed:
                      providerIndex > 0 || model !== provider.models[0],

                    durationMs: Date.now() - startTime,

                    trace,
                  };
                } catch (error) {
                  if (clientSignal?.aborted || deadlineSignal.aborted) {
                    settle("neutral");
                    recordAIAttempt(
                      provider.name,
                      clientSignal?.aborted ? "cancelled" : "failure",
                      performance.now() - attemptStarted,
                    );

                    checkCancellation(clientSignal, deadlineSignal);
                  }

                  const normalized = attemptSignal.aborted
                    ? new AIProviderError("AI_TIMEOUT", {
                        status: 504,
                        countsAsFailure: true,
                      })
                    : normalizeProviderError(error);

                  settle(normalized.countsAsFailure ? "failure" : "neutral");
                  recordAIAttempt(
                    provider.name,
                    "failure",
                    performance.now() - attemptStarted,
                  );

                  lastError = normalized;

                  trace.push({
                    provider: provider.name,

                    model,

                    status: "failed",

                    code: normalized.code,
                    durationMs: Math.round(performance.now() - attemptStarted),
                  });

                  log("AI attempt failed", {
                    provider: provider.name,

                    model,

                    code: normalized.code,

                    attempt: attempts,
                    durationMs: Math.round(performance.now() - attemptStarted),
                  });

                  if (!normalized.fallback) {
                    throw new ApiError(
                      normalized.status,
                      "AI could not process this request.",
                      [],
                      normalized.code,
                    );
                  }
                  // Provider-level failure

                  if (normalized.scope === "provider") {
                    providerCooldown.block(
                      provider.name,

                      Math.max(
                        config.providerCooldownMs ?? 60000,
                        normalized.retryAfterMs ?? 0,
                      ),
                    );

                    continue providerLoop;
                  }

                  // Model-level rate limit

                  if (normalized.code === "AI_PROVIDER_RATE_LIMITED") {
                    modelCooldown.block(
                      modelKey,

                      Math.max(
                        config.modelRateLimitCooldownMs ?? 60000,
                        normalized.retryAfterMs ?? 0,
                      ),
                    );

                    break;
                  }

                  // Missing or inaccessible model

                  if (
                    normalized.code === "AI_MODEL_NOT_FOUND" ||
                    normalized.code === "AI_MODEL_ACCESS_DENIED"
                  ) {
                    modelCooldown.block(
                      modelKey,

                      config.modelNotFoundCooldownMs ?? 300000,
                    );

                    break;
                  }

                  const canRetry =
                    normalized.retryable &&
                    retry < config.retriesPerModel &&
                    attempts < attemptLimit &&
                    // Leave attempt slots for distinct remaining models when possible.
                    attemptLimit - attempts >
                      provider.models.length -
                        provider.models.indexOf(model) -
                        1 &&
                    deadlineAt - performance.now() >
                      (config.minAttemptMs ?? 1) * (remainingProviders + 1) +
                        config.retryMaxMs;

                  if (!canRetry) {
                    break;
                  }

                  await waitBeforeRetry(retry, {
                    baseMs: config.retryBaseMs,

                    maxMs: config.retryMaxMs,

                    signal,
                  });
                }
              }
            }
          }

          throw new ApiError(
            lastError?.status ?? 503,

            "AI providers are temporarily unavailable.",

            [],

            lastError?.code ?? "AI_UNAVAILABLE",
          );
        },

        signal,
      );
    } catch (error) {
      checkCancellation(clientSignal, deadlineSignal);

      throw error;
    }
  }

  function getHealth() {
    return {
      providers: providers.map((provider) => ({
        name: provider.name,

        models: provider.models,

        circuit: circuits.get(provider.name).getStatus(),
      })),

      concurrency: concurrency.getStatus(),
    };
  }

  return {
    generate,
    getHealth,
  };
}

export const aiEngine = createAIEngine({
  providers: getProviders(),

  config: aiConfig,

  log: (message, metadata) => logger.warn(message, metadata),
});
