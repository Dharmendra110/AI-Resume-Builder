import { aiConfig } from "../../config/ai.js";

import geminiProvider
  from "./providers/geminiProvider.js";

import {
  ollamaLocalProvider,
  ollamaCloudProvider,
} from "./providers/ollamaProvider.js";

const registry = new Map([
  ["gemini", geminiProvider],

  ["ollama-local", ollamaLocalProvider],

  ["ollama-cloud", ollamaCloudProvider],
]);

const priority = [
  "gemini",
  "ollama-local",
  "ollama-cloud",
];

export function getProviders() {
  if (!aiConfig.enabled) {
    return [];
  }

  return priority
    .filter(name =>
      aiConfig.providerOrder.includes(name)
    )
    .map(name => registry.get(name))
    .filter(provider =>
      provider &&
      provider.models.length > 0
    );
}

export function getProvider(name) {
  return getProviders().find(
    provider => provider.name === name
  );
}