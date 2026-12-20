// Cache only successful model metadata, never prompts/output or failed requests.
function awaitCaller(promise, signal) {
  if (!signal) return promise;
  if (signal.aborted) return Promise.reject(signal.reason);
  return new Promise((resolve, reject) => {
    const abort = () => { cleanup(); reject(signal.reason); };
    const cleanup = () => signal.removeEventListener("abort", abort);
    signal.addEventListener("abort", abort, { once: true });
    promise.then(
      (value) => { cleanup(); resolve(value); },
      (error) => { cleanup(); reject(error); },
    );
  });
}

export function createDiscoveryCache({ ttlMs, timeoutMs, now = Date.now }) {
  // Fixed provider instances from the registry; WeakMap permits replacement GC.
  const entries = new WeakMap();
  return async function list(provider, callerSignal) {
    callerSignal?.throwIfAborted();
    let entry = entries.get(provider);
    if (!entry) {
      entry = { pending: null, value: null, expiresAt: 0 };
      entries.set(provider, entry);
    }
    if (entry.value && now() < entry.expiresAt) return [...entry.value];
    if (!entry.pending) {
      const timeout = AbortSignal.timeout(timeoutMs);
      // A caller disconnect must not cancel work shared by other callers.
      entry.pending = Promise.resolve().then(() => awaitCaller(
        Promise.resolve().then(() => provider.listModels({ signal: timeout })), timeout,
      )).then((models) => {
        timeout.throwIfAborted();
        if (!Array.isArray(models)) throw new TypeError("Invalid model list");
        entry.value = [...new Set(models.filter((m) => typeof m === "string" && m.length <= 256))].slice(0, 200);
        entry.expiresAt = now() + ttlMs;
        return entry.value;
      }).catch((error) => {
        if (timeout.aborted) {
          const failure = new Error("Model discovery timed out");
          failure.code = "AI_TIMEOUT";
          throw failure;
        }
        throw error;
      }).finally(() => { entry.pending = null; });
      // Handles a rejection even if every caller has disconnected.
      entry.pending.catch(() => {});
    }
    return [...await awaitCaller(entry.pending, callerSignal)];
  };
}
