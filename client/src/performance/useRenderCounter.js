import { useEffect } from "react";

import { PERFORMANCE_ENABLED } from "./performanceConfig.js";

import { recordMetric } from "./performanceMonitor.js";

export default function useRenderCounter(componentName) {
  useEffect(() => {
    if (!PERFORMANCE_ENABLED) return;

    recordMetric(`commit:${componentName}`, 0);
  });
}
