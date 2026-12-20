// The overall deadline includes queue time. Reserve a small time slice for later providers.
export function getAttemptBudget({ remainingMs, attemptTimeoutMs, minAttemptMs = 1, remainingProviders = 0 }) {
  const minimum = Math.max(1, Math.min(minAttemptMs, attemptTimeoutMs));
  const remaining = Math.floor(remainingMs);
  if (remaining < minimum) return 0;
  const reserve = Math.min(remaining - minimum, remainingProviders * (minimum + 100));
  return Math.min(attemptTimeoutMs, remaining - reserve);
}
