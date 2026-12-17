export class AIProviderError extends Error {
  constructor(
    code,
    {
      status = 502,

      retryable = false,

      fallback = true,

      countsAsFailure = false,

      scope = "model",

      retryAfterMs = 0,
    } = {},
  ) {
    super(code);

    this.name = "AIProviderError";

    this.code = code;

    this.status = status;

    this.retryable = retryable;

    this.fallback = fallback;

    this.countsAsFailure = countsAsFailure;

    this.scope = scope;

    this.retryAfterMs = retryAfterMs;
  }
}

export function normalizeProviderError(error) {
  if (error instanceof AIProviderError) {
    return error;
  }

  const status = Number(
    error?.status ?? error?.statusCode ?? error?.error?.code,
  );

  const retryAfterMs = Number(error?.retryAfterMs) || 0;

  // Model-specific rate limit by default.
  // A generic 429 does not prove that the
  // entire provider account is exhausted.

  if (status === 429) {
    return new AIProviderError("AI_PROVIDER_RATE_LIMITED", {
      status: 503,
      scope: "model",
      retryAfterMs,
    });
  }

  if (status === 404) {
    return new AIProviderError("AI_MODEL_NOT_FOUND", {
      status: 502,
      scope: "model",
    });
  }

  if (status === 401) {
    return new AIProviderError("AI_CONFIGURATION_ERROR", {
      status: 503,
      scope: "provider",
    });
  }

  // A 403 may represent model access
  // restrictions rather than invalid keys.

  if (status === 403) {
    return new AIProviderError("AI_MODEL_ACCESS_DENIED", {
      status: 503,
      scope: "model",
    });
  }

  if (status === 402) {
    return new AIProviderError("AI_ACCOUNT_QUOTA_EXHAUSTED", {
      status: 503,
      scope: "provider",
    });
  }

  if (status === 400) {
    return new AIProviderError("AI_REQUEST_REJECTED", {
      status: 502,
      fallback: false,
    });
  }

  if (status >= 500 || status === 408 || error instanceof TypeError) {
    return new AIProviderError("AI_PROVIDER_UNAVAILABLE", {
      status: 503,
      retryable: true,
      countsAsFailure: true,
    });
  }

  return new AIProviderError("AI_PROVIDER_ERROR", {
    status: 502,
    fallback: false,
  });
}

export default AIProviderError;
