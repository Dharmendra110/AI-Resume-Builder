import { performance } from "node:perf_hooks";
import { recordRequest } from "../performance/runtimeMonitor.js";

const known = new Set(["auth", "resumes", "templates", "ai", "ats", "metrics"]);

export function requestGroup(path) {
  if (path === "/" || path === "/health" || path.startsWith("/health/")) return "health";
  const group = path.split("/")[3];
  if (!path.startsWith("/api/v1/")) return "other";
  if (group === "health" || group === "ready") return "health";
  return known.has(group) ? group : "other";
}

export function requestTiming(req, res, next) {
  const start = performance.now();
  const group = requestGroup(req.path);
  let recorded = false;
  function complete(aborted) {
    if (recorded) return;
    recorded = true;
    recordRequest(group, res.statusCode, performance.now() - start, aborted);
  }
  res.once("finish", () => complete(false));
  res.once("close", () => complete(!res.writableFinished));
  next();
}
