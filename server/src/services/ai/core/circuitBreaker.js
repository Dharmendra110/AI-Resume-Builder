export class CircuitBreaker {
  constructor({ threshold = 3, cooldownMs = 30000, now = Date.now } = {}) {
    this.threshold = threshold;
    this.cooldownMs = cooldownMs;
    this.now = now;

    this.state = "CLOSED";

    this.failures = 0;

    this.openedAt = null;

    this.generation = 0;
  }

  open() {
    this.state = "OPEN";

    this.openedAt = this.now();

    this.generation++;
  }

  acquire() {
    let probe = false;

    if (this.state === "OPEN") {
      const elapsed = this.now() - this.openedAt;

      if (elapsed < this.cooldownMs) {
        return null;
      }

      this.state = "HALF_OPEN";

      probe = true;
    } else if (this.state === "HALF_OPEN") {
      // Only one recovery probe.

      return null;
    }

    const generation = this.generation;

    let settled = false;

    return (outcome) => {
      if (settled) return;

      settled = true;

      // Ignore stale completions from a
      // previous circuit generation.

      if (generation !== this.generation) {
        return;
      }

      if (outcome === "neutral") {
        if (probe) {
          this.open();
        }

        return;
      }

      if (outcome === "success") {
        this.failures = 0;

        this.state = "CLOSED";

        this.openedAt = null;

        if (probe) {
          this.generation++;
        }

        return;
      }

      this.failures++;

      if (probe || this.failures >= this.threshold) {
        this.open();
      }
    };
  }

  getStatus() {
    return {
      state: this.state,

      failures: this.failures,

      retryAfterMs:
        this.state === "OPEN"
          ? Math.max(0, this.cooldownMs - (this.now() - this.openedAt))
          : 0,
    };
  }
}
