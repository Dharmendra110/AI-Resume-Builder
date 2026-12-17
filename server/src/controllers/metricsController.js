import { aiEngine } from "../services/ai/aiService.js";

export function getRuntimeMetrics(req, res) {
  res.setHeader("Cache-Control", "no-store");

  const memory = process.memoryUsage();

  const mb = (bytes) => Math.round(bytes / 1024 / 1024);

  return res.json({
    success: true,

    data: {
      uptimeSeconds: Math.floor(process.uptime()),

      memoryMB: {
        rss: mb(memory.rss),

        heapUsed: mb(memory.heapUsed),

        heapTotal: mb(memory.heapTotal),
      },

      ai: aiEngine.getHealth(),
    },
  });
}
