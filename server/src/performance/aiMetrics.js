const providers = new Set(["gemini", "ollama-local", "ollama-cloud"]);
const counters = new Map();

export function recordAIAttempt(provider, outcome, durationMs) {
  if (!providers.has(provider) || !["success", "failure", "cancelled"].includes(outcome)) return;
  if (!Number.isFinite(durationMs) || durationMs < 0) return;
  const row = counters.get(provider) ?? { success: 0, failure: 0, cancelled: 0, totalMs: 0, maxMs: 0 };
  row[outcome]++;
  row.totalMs += durationMs;
  row.maxMs = Math.max(row.maxMs, durationMs);
  counters.set(provider, row);
}

export function getAIAttemptMetrics() {
  return Object.fromEntries([...counters].map(([provider, row]) => {
    const { totalMs, ...rest } = row;
    const count = row.success + row.failure + row.cancelled;
    return [provider, { ...rest, count, averageMs: totalMs / count }];
  }));
}
