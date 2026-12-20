import { Profiler } from "react";

import {
  PERFORMANCE_ENABLED,
  PERFORMANCE_CONFIG,
} from "./performanceConfig.js";

import { recordMetric } from "./performanceMonitor.js";

function handleRender(
  id,
  phase,
  actualDuration,
  baseDuration,
  startTime,
  commitTime,
) {
  recordMetric(`react:${id}`, actualDuration, {
    phase,

    baseDuration,

    startTime,

    commitTime,

    slow: actualDuration > PERFORMANCE_CONFIG.slowRenderMs,
  });
}

const PerformanceProfiler = ({ id, children }) => {
  if (!PERFORMANCE_ENABLED) {
    return children;
  }

  return (
    <Profiler id={id} onRender={handleRender}>
      {children}
    </Profiler>
  );
};

export default PerformanceProfiler;
