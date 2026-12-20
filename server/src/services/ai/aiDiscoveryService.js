import { getProviders } from "./providerRegistry.js";
import { aiEngine } from "./aiService.js";
import { aiConfig } from "../../config/ai.js";
import { normalizeProviderError } from "./core/AIProviderError.js";
import { createDiscoveryCache } from "./core/discoveryCache.js";

const list = createDiscoveryCache({
  ttlMs: aiConfig.discoveryCacheMs,
  timeoutMs: aiConfig.discoveryTimeoutMs,
});

export async function discoverAIModels(clientSignal) {
  const providers = getProviders();
  return Promise.all(
    providers.map(async (provider) => {
      try {
        const availableModels = await list(provider, clientSignal);
        return {
          provider: provider.name,
          status: "available",
          configuredModels: provider.models,
          availableModels,
        };
      } catch (error) {
        return {
          provider: provider.name,
          status: "unavailable",
          configuredModels: provider.models,
          availableModels: [],
          code:
            error?.code === "AI_TIMEOUT"
              ? "AI_TIMEOUT"
              : clientSignal?.aborted
                ? "AI_CANCELLED"
                : normalizeProviderError(error).code,
        };
      }
    }),
  );
}

export function getAIHealth() {
  return aiEngine.getHealth();
}

export function getAIProviderOptions() {
  return getProviders().map((provider) => ({ name: provider.name }));
}
