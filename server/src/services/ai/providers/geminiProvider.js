import { getGeminiClient } from "../../../config/gemini.js";

import { env } from "../../../config/env.js";

import AIProviderError from "../core/AIProviderError.js";

function normalizeUsage(metadata) {
  return {
    inputTokens: metadata?.promptTokenCount ?? null,

    outputTokens: metadata?.candidatesTokenCount ?? null,

    totalTokens: metadata?.totalTokenCount ?? null,
  };
}

export const geminiProvider = {
  name: "gemini",

  models: env.GEMINI_MODELS,

  async generate({
    model,
    prompt,
    systemInstruction,
    jsonSchema,
    signal,
    maxOutputTokens,
  }) {
    const ai = getGeminiClient();

    const response = await ai.models.generateContent({
      model,

      contents: prompt,

      config: {
        temperature: 0.2,

        maxOutputTokens,

        abortSignal: signal,

        ...(systemInstruction && {
          systemInstruction,
        }),

        ...(jsonSchema && {
          responseMimeType: "application/json",

          responseJsonSchema: jsonSchema,
        }),
      },
    });

    if (response.promptFeedback?.blockReason) {
      throw new AIProviderError("AI_CONTENT_BLOCKED", {
        status: 422,
        fallback: false,
      });
    }

    const finishReason = response.candidates?.[0]?.finishReason;

    if (
      [
        "SAFETY",
        "BLOCKLIST",
        "PROHIBITED_CONTENT",
        "SPII",
        "RECITATION",
      ].includes(finishReason)
    ) {
      throw new AIProviderError("AI_CONTENT_BLOCKED", {
        status: 422,
        fallback: false,
      });
    }

    if (finishReason === "MAX_TOKENS") {
      throw new AIProviderError("AI_OUTPUT_TRUNCATED");
    }

    const text = response.text?.trim();

    if (!text) {
      throw new AIProviderError("INVALID_AI_RESPONSE");
    }

    return {
      provider: "gemini",

      model: response.modelVersion || model,

      text,

      usage: normalizeUsage(response.usageMetadata),
    };
  },

  async listModels({ signal }) {
    const ai = getGeminiClient();

    const pager = await ai.models.list({
      config: {
        pageSize: 100,
        abortSignal: signal,
      },
    });

    const models = [];

    for await (const model of pager) {
      signal?.throwIfAborted();

      if (model.name && model.supportedActions?.includes("generateContent")) {
        models.push(model.name.replace(/^models\//, ""));
      }

      if (models.length >= 200) break;
    }

    return models;
  },
};

export default geminiProvider;
