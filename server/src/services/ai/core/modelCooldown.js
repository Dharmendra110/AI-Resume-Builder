export class ModelCooldown {
  constructor({
    now = Date.now,
  } = {}) {
    this.now = now;

    this.entries = new Map();
  }

  block(key, durationMs) {
    if (
      !Number.isFinite(durationMs) ||
      durationMs <= 0
    ) {
      return;
    }

    const until =
      this.now() + durationMs;

    const existing =
      this.entries.get(key) ?? 0;

    this.entries.set(
      key,
      Math.max(existing, until)
    );
  }

  remaining(key) {
    const until =
      this.entries.get(key);

    if (until === undefined) {
      return 0;
    }

    const remaining =
      until - this.now();

    if (remaining <= 0) {
      this.entries.delete(key);

      return 0;
    }

    return remaining;
  }

  isBlocked(key) {
    return this.remaining(key) > 0;
  }
}

export function getModelKey(
  provider,
  model
) {
  return JSON.stringify([
    provider,
    model,
  ]);
}