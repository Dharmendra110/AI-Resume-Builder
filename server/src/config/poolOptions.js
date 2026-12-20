function integer(source, key, fallback, min, max) {
  const raw = source[key] ?? String(fallback);
  if (!/^\d+$/.test(String(raw))) throw new Error(`Invalid ${key}`);
  const value = Number(raw);
  if (!Number.isSafeInteger(value) || value < min || value > max) {
    throw new Error(`Invalid ${key}: expected ${min}–${max}`);
  }
  return value;
}

export function getPoolOptions(source) {
  const maxPoolSize = integer(source, "MONGO_MAX_POOL_SIZE", 10, 1, 100);
  const minPoolSize = integer(source, "MONGO_MIN_POOL_SIZE", 0, 0, maxPoolSize);
  return {
    maxPoolSize,
    minPoolSize,
    maxConnecting: 2,
    maxIdleTimeMS: integer(source, "MONGO_MAX_IDLE_MS", 60000, 1000, 600000),
    waitQueueTimeoutMS: integer(source, "MONGO_WAIT_QUEUE_MS", 10000, 1000, 60000),
  };
}
