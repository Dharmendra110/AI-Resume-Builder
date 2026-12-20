import {
  PERFORMANCE_ENABLED,
  PERFORMANCE_CONFIG,
} from "./performanceConfig.js";

// ==========================================
// IN-MEMORY METRICS
// ==========================================

let samples = [];

let droppedSamples = 0;

// ==========================================
// START MEASUREMENT
// ==========================================

export function startMeasurement() {
  return PERFORMANCE_ENABLED
    ? performance.now()
    : null;
}

// ==========================================
// RECORD METRIC
// ==========================================

export function recordMetric(
  name,
  duration = 0,
  details = {},
) {
  if (!PERFORMANCE_ENABLED) return;

  if (!Number.isFinite(duration) || duration < 0) {
    return;
  }

  if (samples.length >= PERFORMANCE_CONFIG.maxSamples) {
    droppedSamples++;

    return;
  }

  samples.push({
    name,
    duration,
    timestamp: performance.now(),
    details: { ...details },
  });
}

// ==========================================
// FINISH MEASUREMENT
// ==========================================

export function endMeasurement(
  name,
  startedAt,
  details = {},
) {
  if (startedAt === null) return;

  recordMetric(
    name,
    performance.now() - startedAt,
    details,
  );
}

// ==========================================
// MEASURE SYNCHRONOUS WORK
// ==========================================

export function measureSync(name, callback) {
  if (!PERFORMANCE_ENABLED) {
    return callback();
  }

  const startedAt = startMeasurement();

  try {
    return callback();
  } finally {
    endMeasurement(name, startedAt);
  }
}

// ==========================================
// MEASURE ASYNCHRONOUS WORK
// ==========================================

export async function measureAsync(
  name,
  callback,
) {
  if (!PERFORMANCE_ENABLED) {
    return callback();
  }

  const startedAt = startMeasurement();

  let outcome = "success";

  try {
    return await callback();
  } catch (error) {
    outcome =
      error.name === "AbortError"
        ? "aborted"
        : "error";

    throw error;
  } finally {
    endMeasurement(name, startedAt, {
      outcome,
    });
  }
}

// ==========================================
// PERCENTILE CALCULATION
// ==========================================

export function percentile(values, percent) {
  if (!values.length) return 0;

  const sorted = [...values].sort(
    (a, b) => a - b,
  );

  const index = Math.max(
    0,
    Math.min(
      sorted.length - 1,
      Math.ceil((percent / 100) * sorted.length) - 1,
    ),
  );

  return sorted[index];
}

// ==========================================
// SUMMARY
// ==========================================

export function summarizeMetrics(entries) {
  const groups = new Map();

  for (const entry of entries) {
    if (!groups.has(entry.name)) {
      groups.set(entry.name, []);
    }

    groups.get(entry.name).push(entry.duration);
  }

  return Array.from(
    groups,
    ([name, durations]) => {
      const total = durations.reduce(
        (sum, duration) => sum + duration,
        0,
      );

      return {
        metric: name,

        count: durations.length,

        totalMs: Number(total.toFixed(2)),

        averageMs: Number(
          (total / durations.length).toFixed(2),
        ),

        p95Ms: Number(
          percentile(durations, 95).toFixed(2),
        ),

        maxMs: Number(
          Math.max(...durations).toFixed(2),
        ),
      };
    },
  );
}

// ==========================================
// READ METRICS
// ==========================================

export function getPerformanceReport() {
  return {
    enabled: PERFORMANCE_ENABLED,

    generatedAt: new Date().toISOString(),

    sampleCount: samples.length,

    droppedSamples,

    summary: summarizeMetrics(samples),

    samples: structuredClone(samples),
  };
}

// ==========================================
// RESET
// ==========================================

export function resetPerformanceMetrics() {
  samples = [];

  droppedSamples = 0;
}

// ==========================================
// CONSOLE REPORT
// ==========================================

export function printPerformanceReport() {
  const report = getPerformanceReport();

  console.table(report.summary);

  console.log({
    sampleCount: report.sampleCount,
    droppedSamples: report.droppedSamples,
  });

  return report;
}

// ==========================================
// DOWNLOAD JSON
// ==========================================

export function downloadPerformanceReport() {
  const report = getPerformanceReport();

  const blob = new Blob(
    [JSON.stringify(report, null, 2)],
    {
      type: "application/json",
    },
  );

  const url = URL.createObjectURL(blob);

  const anchor = document.createElement("a");

  anchor.href = url;

  anchor.download =
    `resume-performance-${Date.now()}.json`;

  anchor.click();

  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);
}