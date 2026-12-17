import {
  getProviders,
} from "./providerRegistry.js";

import {
  aiEngine,
} from "./aiService.js";

import {
  normalizeProviderError,
} from "./core/AIProviderError.js";

export async function discoverAIModels(
  clientSignal
) {
  const providers =
    getProviders();

  const results =
    await Promise.all(
      providers.map(async provider => {
        const timeout =
          AbortSignal.timeout(10000);

        const signal =
          AbortSignal.any(
            [
              clientSignal,
              timeout,
            ].filter(Boolean)
          );

        try {
          const availableModels =
            await provider.listModels({
              signal,
            });

          return {
            provider: provider.name,

            status: "available",

            configuredModels:
              provider.models,

            availableModels,
          };

        } catch (error) {
          return {
            provider: provider.name,

            status: "unavailable",

            configuredModels:
              provider.models,

            availableModels: [],

            code: timeout.aborted
              ? "AI_TIMEOUT"
              : normalizeProviderError(
                  error
                ).code,
          };
        }
      })
    );

  return results;
}

export function getAIHealth() {
  return aiEngine.getHealth();
}

export function getAIProviderOptions() {
  return getProviders().map(
    provider => ({
      name: provider.name,
    })
  );
}