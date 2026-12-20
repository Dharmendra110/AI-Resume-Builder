import { monitorEventLoopDelay, performance } from "node:perf_hooks";

const buckets = [5, 10, 25, 50, 100, 250, 500, 1000, 3000, 10000];
const groups = new Set([
  "health",
  "auth",
  "resumes",
  "templates",
  "ai",
  "ats",
  "metrics",
  "other",
]);
const stats = new Map();
let histogram;
let timer;
let lastLoop;
let loopSample = null;

export function recordRequest(group, status, duration, aborted = false) {
  if (!groups.has(group)) group = "other";
  const entry = stats.get(group) ?? {
    count: 0,
    errors: 0,
    serverErrors: 0,
    aborted: 0,
    totalMs: 0,
    maxMs: 0,
    buckets: Array(buckets.length + 1).fill(0),
  };
  entry.count++;
  if (aborted) entry.aborted++;
  else if (status >= 400) {
    entry.errors++;
    if (status >= 500) entry.serverErrors++;
  }
  entry.totalMs += duration;
  entry.maxMs = Math.max(entry.maxMs, duration);
  const index = buckets.findIndex((limit) => duration <= limit);
  entry.buckets[index < 0 ? buckets.length : index]++;
  stats.set(group, entry);
}

function sample() {
  const next = performance.eventLoopUtilization();
  const delta = performance.eventLoopUtilization(next, lastLoop);
  lastLoop = next;
  loopSample = {
    utilization: delta.utilization,
    p95DelayMs: histogram.count ? histogram.percentile(95) / 1e6 : null,
    maxDelayMs: histogram.count ? histogram.max / 1e6 : null,
  };
  histogram.reset();
}

export function startRuntimeMonitor() {
  if (timer) return;
  histogram = monitorEventLoopDelay({ resolution: 20 });
  histogram.enable();
  lastLoop = performance.eventLoopUtilization();
  loopSample = null;
  timer = setInterval(sample, 30000);
  timer.unref();
}

export function stopRuntimeMonitor() {
  if (timer) clearInterval(timer);
  timer = undefined;
  histogram?.disable();
  histogram = undefined;
}

export function getRuntimeSnapshot() {
  return {
    eventLoop: loopSample,
    requestHistogramBoundsMs: [...buckets, "overflow"],
    requests: Object.fromEntries(
      [...stats].map(([key, value]) => [
        key,
        {
          count: value.count,
          errors: value.errors,
          serverErrors: value.serverErrors,
          aborted: value.aborted,
          averageMs: value.totalMs / value.count,
          maxMs: value.maxMs,
          histogram: [...value.buckets],
        },
      ]),
    ),
  };
}
