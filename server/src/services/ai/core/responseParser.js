import AIProviderError
  from "./AIProviderError.js";

export function parseStructuredResponse(
  text,
  schema
) {
  if (
    typeof text !== "string" ||
    !text.trim()
  ) {
    throw new AIProviderError(
      "INVALID_AI_RESPONSE"
    );
  }

  if (text.length > 200000) {
    throw new AIProviderError(
      "AI_RESPONSE_TOO_LARGE"
    );
  }

  const cleaned = text
    .trim()
    .replace(
      /^```(?:json)?\s*([\s\S]*?)\s*```$/i,
      "$1"
    );

  let parsed;

  try {
    parsed = JSON.parse(cleaned);

  } catch {
    throw new AIProviderError(
      "INVALID_AI_JSON"
    );
  }

  const result =
    schema.safeParse(parsed);

  if (!result.success) {
    throw new AIProviderError(
      "INVALID_AI_RESPONSE"
    );
  }

  return result.data;
}