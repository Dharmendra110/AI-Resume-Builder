import ApiError
  from "../../../utils/ApiError.js";

export class ConcurrencyManager {
  constructor({
    maxConcurrent = 3,
    maxQueue = 10,
  } = {}) {
    this.maxConcurrent = maxConcurrent;

    this.maxQueue = maxQueue;

    this.active = 0;

    this.queue = [];
  }

  createRelease() {
    let released = false;

    return () => {
      if (released) return;

      released = true;

      this.active--;

      this.drain();
    };
  }

  acquire(signal) {
    if (signal?.aborted) {
      return Promise.reject(
        signal.reason
      );
    }

    if (
      this.active < this.maxConcurrent
    ) {
      this.active++;

      return Promise.resolve(
        this.createRelease()
      );
    }

    if (
      this.queue.length >= this.maxQueue
    ) {
      return Promise.reject(
        new ApiError(
          503,
          "AI service is busy. Please retry.",
          [],
          "AI_QUEUE_FULL"
        )
      );
    }

    return new Promise(
      (resolve, reject) => {
        const entry = {
          resolve,
          reject,
          signal,

          onAbort: null,
        };

        entry.onAbort = () => {
          const index =
            this.queue.indexOf(entry);

          if (index >= 0) {
            this.queue.splice(index, 1);
          }

          reject(signal.reason);
        };

        signal?.addEventListener(
          "abort",
          entry.onAbort,
          { once: true }
        );

        this.queue.push(entry);
      }
    );
  }

  drain() {
    while (
      this.active < this.maxConcurrent &&
      this.queue.length > 0
    ) {
      const entry =
        this.queue.shift();

      entry.signal?.removeEventListener(
        "abort",
        entry.onAbort
      );

      if (entry.signal?.aborted) {
        entry.reject(
          entry.signal.reason
        );

        continue;
      }

      this.active++;

      entry.resolve(
        this.createRelease()
      );
    }
  }

  async run(task, signal) {
    const release =
      await this.acquire(signal);

    try {
      signal?.throwIfAborted();

      return await task();

    } finally {
      release();
    }
  }

  getStatus() {
    return {
      active: this.active,

      queued: this.queue.length,

      maxConcurrent:
        this.maxConcurrent,

      maxQueue: this.maxQueue,
    };
  }
}