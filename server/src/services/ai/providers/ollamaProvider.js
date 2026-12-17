import { env } from "../../../config/env.js";

import AIProviderError, {
  normalizeProviderError,
} from "../core/AIProviderError.js";

export function createOllamaProvider({
  name,
  baseURL,
  apiKey = "",
  models,
  supportsStructuredOutput = false,
}) {
  const base = baseURL.replace(/\/+$/, "");

  async function request(path, { method = "GET", body, signal } = {}) {
    const response = await fetch(`${base}${path}`, {
      method,

      headers: {
        Accept: "application/json",

        ...(body !== undefined && {
          "Content-Type": "application/json",
        }),

        ...(apiKey && {
          Authorization: `Bearer ${apiKey}`,
        }),
      },

      redirect: "error",

      signal,

      ...(body !== undefined && {
        body: JSON.stringify(body),
      }),
    });

    if (!response.ok) {
      const retryAfter = response.headers.get("Retry-After");

      const seconds = Number(retryAfter);

      const retryAfterMs =
        retryAfter && Number.isFinite(seconds)
          ? Math.max(0, seconds * 1000)
          : 0;

      await response.body?.cancel();

      throw normalizeProviderError({
        status: response.status,
        retryAfterMs,
      });
    }

    try {
      return await response.json();
    } catch (error) {
      if (signal?.aborted) throw error;

      throw new AIProviderError("INVALID_AI_RESPONSE");
    }
  }

  return {
    name,
    models,

    async generate({
      model,
      prompt,
      jsonSchema,
      systemInstruction,
      signal,
      maxOutputTokens,
    }) {
      const structuredPrompt = jsonSchema
        ? `${prompt}

Return only a JSON object matching this schema:
${JSON.stringify(jsonSchema)}
Do not use Markdown code fences.`
        : prompt;

      const response = await request("/api/chat", {
        method: "POST",
        signal,

        body: {
          model,

          messages: [
            ...(systemInstruction
              ? [
                  {
                    role: "system",
                    content: systemInstruction,
                  },
                ]
              : []),

            {
              role: "user",
              content: structuredPrompt,
            },
          ],
          stream: false,

          options: {
            temperature: 0.2,

            num_predict: maxOutputTokens,
          },

          ...(supportsStructuredOutput && jsonSchema
            ? { format: jsonSchema }
            : {}),
        },
      });

      const text = response.message?.content?.trim();

      if (response.done_reason === "length") {
        throw new AIProviderError("AI_OUTPUT_TRUNCATED");
      }

      if (!text) {
        throw new AIProviderError("INVALID_AI_RESPONSE");
      }

      const inputTokens = response.prompt_eval_count ?? null;

      const outputTokens = response.eval_count ?? null;

      return {
        provider: name,
        model,
        text,

        usage: {
          inputTokens,
          outputTokens,

          totalTokens:
            inputTokens !== null && outputTokens !== null
              ? inputTokens + outputTokens
              : null,
        },
      };
    },

    async listModels({ signal }) {
      const response = await request("/api/tags", {
        signal,
      });

      if (!Array.isArray(response.models)) {
        throw new AIProviderError("INVALID_AI_RESPONSE");
      }

      return response.models
        .map((item) => item.model || item.name)
        .filter((value) => typeof value === "string" && value.length > 0)
        .slice(0, 200);
    },
  };
}

export const ollamaLocalProvider = createOllamaProvider({
  name: "ollama-local",

  baseURL: env.OLLAMA_LOCAL_URL,

  models: env.OLLAMA_LOCAL_MODELS,

  supportsStructuredOutput: true,
});

export const ollamaCloudProvider = createOllamaProvider({
  name: "ollama-cloud",

  baseURL: "https://ollama.com",

  apiKey: env.OLLAMA_API_KEY,

  models: env.OLLAMA_CLOUD_MODELS,

  supportsStructuredOutput: false,
});
