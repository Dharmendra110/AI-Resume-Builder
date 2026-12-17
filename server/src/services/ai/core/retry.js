import {
  setTimeout as sleep,
} from "node:timers/promises";

export function getBackoffDelay(
  attempt,
  {
    baseMs = 500,
    maxMs = 3000,
    random = Math.random,
  } = {}
) {
  const cappedDelay =
    Math.min(
      maxMs,
      baseMs * 2 ** attempt
    );

  // Equal jitter:
  // wait between 50% and 100%
  // of the calculated delay.

  return Math.floor(
    cappedDelay / 2 +
    random() * cappedDelay / 2
  );
}

export async function waitBeforeRetry(
  attempt,
  {
    baseMs,
    maxMs,
    signal,
  }
) {
  const delay =
    getBackoffDelay(attempt, {
      baseMs,
      maxMs,
    });

  await sleep(
    delay,
    undefined,
    { signal }
  );
}