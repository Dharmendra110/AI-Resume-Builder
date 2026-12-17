import dotenv from "dotenv";
import { z } from "zod";
import { fileURLToPath } from "node:url";

dotenv.config({
  path: fileURLToPath(new URL("../../.env", import.meta.url)),
});

// ==========================================
// Reusable validation helpers
// ==========================================

const positiveInteger = (defaultValue, max = Number.MAX_SAFE_INTEGER) =>
  z.coerce.number().int().positive().max(max).default(defaultValue);

const csv = (defaultValue) =>
  z
    .string()
    .default(defaultValue)
    .transform((value) => [
      ...new Set(
        value
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
      ),
    ]);

// ==========================================
// Environment schema
// ==========================================

const envSchema = z.object({
  AUTH_RATE_LIMIT_MAX: z.coerce.number().int().min(1).max(10000).default(20),

  REFRESH_RATE_LIMIT_MAX: z.coerce.number().int().min(1).max(10000).default(30),
  // ========================================
  // Application configuration
  // ========================================

  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),

  PORT: positiveInteger(8138, 65535),

  // ========================================
  // JWT configuration
  // ========================================

  JWT_ACCESS_SECRET: z.string().min(64),

  JWT_REFRESH_SECRET: z.string().min(64),

  JWT_ACCESS_TTL_SECONDS: positiveInteger(900, 3600),

  JWT_REFRESH_TTL_SECONDS: positiveInteger(604800, 2592000),

  // ========================================
  // Cookie configuration
  // ========================================

  COOKIE_SECURE: z
    .enum(["true", "false"])
    .default("false")
    .transform((value) => value === "true"),

  COOKIE_SAME_SITE: z.enum(["lax", "strict", "none"]).default("lax"),

  // ========================================
  // Database configuration
  // ========================================

  MONGODB_URI: z
    .string()
    .trim()
    .regex(
      /^mongodb(\+srv)?:\/\//,
      "A valid MongoDB connection URI is required.",
    ),

  // ========================================
  // CORS configuration
  // ========================================

  CLIENT_ORIGINS: z
    .string()
    .default("http://localhost:5173")
    .transform((value) =>
      value
        .split(",")
        .map((origin) => origin.trim())
        .filter(Boolean),
    )
    .refine(
      (origins) =>
        origins.length > 0 &&
        origins.every((origin) => {
          try {
            const url = new URL(origin);

            return (
              ["http:", "https:"].includes(url.protocol) &&
              url.origin === origin
            );
          } catch {
            return false;
          }
        }),
      "CLIENT_ORIGINS must contain valid origins.",
    ),

  TRUST_PROXY_HOPS: z.coerce.number().int().min(0).max(10).default(0),

  // ========================================
  // Rate limiting
  // ========================================

  RATE_LIMIT_WINDOW_MS: positiveInteger(900000),

  RATE_LIMIT_MAX: positiveInteger(200),

  AI_RATE_LIMIT_MAX: positiveInteger(10),

  ATS_RATE_LIMIT_MAX: z.coerce.number().int().min(1).max(10000).default(10),

  // ========================================
  // AI provider configuration — Phase 17
  // ========================================

  AI_ENABLED: z
    .enum(["true", "false"])
    .default("false")
    .transform((value) => value === "true"),

  AI_PROVIDER_ORDER: csv("gemini,ollama-local"),

  // ========================================
  // Gemini configuration
  // ========================================

  GEMINI_API_KEY: z.string().trim().default(""),

  GEMINI_MODELS: csv(
    "gemini-3.5-flash-lite,gemini-3.8-flash,gemini-3.1-flash-lite,gemini-flash-latest",
  ),

  // ========================================
  // Ollama Local configuration
  // ========================================

  OLLAMA_LOCAL_URL: z.string().url().default("http://127.0.0.1:11434"),

  OLLAMA_LOCAL_MODELS: csv("qwen2.5:3b"),

  // ========================================
  // Ollama Cloud configuration
  // ========================================

  OLLAMA_API_KEY: z.string().trim().default(""),

  OLLAMA_CLOUD_MODELS: csv(""),

  // ========================================
  // Model discovery and cooldown
  // =======================================

  AI_DISCOVERY_CACHE_MS: positiveInteger(300000, 3600000),

  AI_DISCOVERY_TIMEOUT_MS: positiveInteger(10000, 30000),

  AI_MODEL_RATE_LIMIT_COOLDOWN_MS: positiveInteger(60000, 3600000),

  AI_MODEL_NOT_FOUND_COOLDOWN_MS: positiveInteger(300000, 3600000),

  AI_PROVIDER_COOLDOWN_MS: positiveInteger(60000, 3600000),

  AI_MIN_ATTEMPT_MS: positiveInteger(2000, 10000),
  // ========================================
  // AI timeout configuration
  // ========================================

  AI_TIMEOUT_MS: positiveInteger(60000, 180000),

  AI_ATTEMPT_TIMEOUT_MS: positiveInteger(15000, 120000),

  // ========================================
  // AI retry configuration
  // ========================================

  AI_MAX_ATTEMPTS: positiveInteger(5, 15),

  AI_RETRIES_PER_MODEL: z.coerce.number().int().min(0).max(3).default(1),

  AI_RETRY_BASE_MS: positiveInteger(500, 10000),

  AI_RETRY_MAX_MS: positiveInteger(3000, 30000),

  // ========================================
  // AI concurrency configuration
  // ========================================

  AI_MAX_CONCURRENT: positiveInteger(3, 50),

  AI_MAX_QUEUE: z.coerce.number().int().min(0).max(100).default(10),

  // ========================================
  // Circuit breaker configuration
  // ========================================

  AI_CIRCUIT_FAILURE_THRESHOLD: positiveInteger(3, 20),

  AI_CIRCUIT_COOLDOWN_MS: positiveInteger(30000, 300000),

  // ========================================
  // AI usage limits
  // ========================================

  AI_DAILY_USER_LIMIT: positiveInteger(20, 10000),

  AI_MAX_OUTPUT_TOKENS: positiveInteger(4096, 32768),

  // ========================================
  // Server shutdown configuration
  // ========================================

  SHUTDOWN_TIMEOUT_MS: positiveInteger(30000, 120000),
});

// ==========================================
// Parse environment variables
// ==========================================

const result = envSchema.safeParse(process.env);

if (!result.success) {
  console.error("Invalid environment configuration:");

  for (const issue of result.error.issues) {
    console.error(`${issue.path.join(".")}: ${issue.message}`);
  }

  throw new Error("Environment validation failed.");
}

const config = result.data;

// ==========================================
// AI provider validation
// ==========================================
// ==========================================
// AI provider validation
// ==========================================

const supportedProviders = ["gemini", "ollama-local", "ollama-cloud"];

if (
  config.AI_PROVIDER_ORDER.some(
    (provider) => !supportedProviders.includes(provider),
  )
) {
  throw new Error("Invalid AI provider order.");
}

if (config.AI_ENABLED) {
  const modelLists = {
    gemini: config.GEMINI_MODELS,
    "ollama-local": config.OLLAMA_LOCAL_MODELS,
    "ollama-cloud": config.OLLAMA_CLOUD_MODELS,
  };

  if (config.AI_PROVIDER_ORDER.length === 0) {
    throw new Error("At least one AI provider is required.");
  }

  for (const provider of config.AI_PROVIDER_ORDER) {
    if (modelLists[provider].length === 0) {
      throw new Error(`No models configured for ${provider}.`);
    }
  }

  if (config.AI_PROVIDER_ORDER.includes("gemini") && !config.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is required.");
  }

  if (
    config.AI_PROVIDER_ORDER.includes("ollama-cloud") &&
    !config.OLLAMA_API_KEY
  ) {
    throw new Error("OLLAMA_API_KEY is required.");
  }

  const modelCount = config.AI_PROVIDER_ORDER.reduce(
    (total, provider) => total + modelLists[provider].length,
    0,
  );

  if (modelCount > config.AI_MAX_ATTEMPTS) {
    throw new Error(
      `AI_MAX_ATTEMPTS (${config.AI_MAX_ATTEMPTS}) ` +
        `must cover all configured models (${modelCount}).`,
    );
  }

  if (config.AI_MIN_ATTEMPT_MS > config.AI_ATTEMPT_TIMEOUT_MS) {
    throw new Error("Invalid AI timeout configuration.");
  }
}

// ==========================================
// AI timeout and retry validation
// ==========================================

if (
  config.AI_ATTEMPT_TIMEOUT_MS > config.AI_TIMEOUT_MS ||
  config.AI_RETRY_BASE_MS > config.AI_RETRY_MAX_MS
) {
  throw new Error("Invalid AI timeout or retry configuration.");
}

// ==========================================
// Ollama Local URL validation
// ==========================================

const ollamaUrl = new URL(config.OLLAMA_LOCAL_URL);

if (
  !["http:", "https:"].includes(ollamaUrl.protocol) ||
  ollamaUrl.username ||
  ollamaUrl.password ||
  ollamaUrl.search ||
  ollamaUrl.hash
) {
  throw new Error("Invalid Ollama Local URL.");
}

// ==========================================
// JWT secret validation
// ==========================================

if (config.JWT_ACCESS_SECRET === config.JWT_REFRESH_SECRET) {
  throw new Error("Access and refresh secrets must be different.");
}

// ==========================================
// SameSite cookie validation
// ==========================================

if (config.COOKIE_SAME_SITE === "none" && !config.COOKIE_SECURE) {
  throw new Error("SameSite=None requires secure cookies.");
}

// ==========================================
// Production cookie validation
// ==========================================

if (config.NODE_ENV === "production" && !config.COOKIE_SECURE) {
  throw new Error("Production requires secure cookies.");
}

// ==========================================
// JWT lifetime validation
// ==========================================

if (config.JWT_REFRESH_TTL_SECONDS <= config.JWT_ACCESS_TTL_SECONDS) {
  throw new Error("Refresh token lifetime must exceed access token lifetime.");
}

if (config.NODE_ENV === "production") {
  const validOrigins = config.CLIENT_ORIGINS.every((origin) =>
    origin.startsWith("https://"),
  );

  if (!validOrigins) {
    throw new Error("Production client origins must use HTTPS.");
  }
}

// ==========================================
// Export validated environment
// ==========================================

export const env = Object.freeze(config);

export const isProduction = env.NODE_ENV === "production";
