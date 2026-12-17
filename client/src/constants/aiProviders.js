export const AI_PROVIDER_LABELS = Object.freeze({
  auto: "Automatic fallback",

  gemini: "Google Gemini",

  ollama: "Ollama",

  "ollama-local": "Ollama Local",

  "ollama-cloud": "Ollama Cloud",
});

export function getAIProviderLabel(provider) {
  return Object.hasOwn(AI_PROVIDER_LABELS, provider)
    ? AI_PROVIDER_LABELS[provider]
    : provider;
}

export function formatProviderSequence(providers = []) {
  return providers
    .map((provider) => getAIProviderLabel(provider.name))
    .join(" → ");
}
