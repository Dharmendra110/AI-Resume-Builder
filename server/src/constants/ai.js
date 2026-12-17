export const AI_PROVIDERS = [
  "gemini",
  "ollama",
  "ollama-local",
  "ollama-cloud",
];

export const ACTIVE_AI_PROVIDERS = [
  "gemini",
  "ollama-local",
  "ollama-cloud",
];

export const AI_PROVIDER_PREFERENCES = [
  "auto",
  ...ACTIVE_AI_PROVIDERS,
];

export const AI_TASKS = [
  "analyze_resume",
  "improve_text",
  "generate_summary",
  "generate_bullets",
  "suggest_skills",
  "analyze_job",
  "tailor_resume",
  "ats_analysis",
];

export const AI_REQUEST_STATUS = [
  "pending",
  "success",
  "failed",
  "cancelled",
];

export const AI_HISTORY_RETENTION_DAYS = 90;


export const AI_ERROR_CODES = Object.freeze({
  TIMEOUT: "AI_TIMEOUT",
  CANCELLED: "AI_CANCELLED",
  RATE_LIMITED: "AI_PROVIDER_RATE_LIMITED",
  UNAVAILABLE: "AI_PROVIDER_UNAVAILABLE",
  INVALID_RESPONSE: "INVALID_AI_RESPONSE",
  CONFIGURATION: "AI_CONFIGURATION_ERROR",
  REJECTED: "AI_REQUEST_REJECTED",
  MODEL_NOT_FOUND: "AI_MODEL_NOT_FOUND",
  CIRCUIT_OPEN: "AI_CIRCUIT_OPEN",
  QUEUE_FULL: "AI_QUEUE_FULL",
  QUOTA_EXCEEDED: "AI_QUOTA_EXCEEDED",
});