// One short-lived boolean, no request/user information, no background timer.
export function createReadinessProbe(check, { ttlMs = 1000, failureTtlMs = 250, now = Date.now } = {}) {
  let cached = false;
  let expiresAt = 0;
  let pending;
  return async function ready() {
    if (pending) return pending;
    if (now() < expiresAt) return cached;
    pending = Promise.resolve().then(check).then(Boolean, () => false).then((value) => {
      cached = value;
      expiresAt = now() + (value ? ttlMs : failureTtlMs);
      return value;
    }).finally(() => { pending = undefined; });
    return pending;
  };
}
