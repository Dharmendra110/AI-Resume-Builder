import { getAIAttemptMetrics } from "./aiMetrics.js";
import { getRuntimeSnapshot } from "./runtimeMonitor.js";
import logger from "../utils/logger.js";

let timer;
const mb = (value) => Math.round(value / 1024 / 1024);

// One cumulative log per minute, no user IDs, paths, prompts, content or secrets.
export function startProductionReporter() {
  if (timer || process.env.NODE_ENV !== "production") return;
  timer = setInterval(() => {
    const memory = process.memoryUsage();
    logger.info("runtime_metrics", {
      uptimeSeconds: Math.floor(process.uptime()),
      memoryMB: {
        rss: mb(memory.rss), heapUsed: mb(memory.heapUsed),
        heapTotal: mb(memory.heapTotal), external: mb(memory.external),
      },
      ...getRuntimeSnapshot(),
      aiAttempts: getAIAttemptMetrics(),
    });
  }, 60000);
  timer.unref();
}

export function stopProductionReporter() {
  if (timer) clearInterval(timer);
  timer = undefined;
}
