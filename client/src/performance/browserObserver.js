import {
  PERFORMANCE_ENABLED,
  PERFORMANCE_CONFIG,
} from "./performanceConfig.js";

import {
  recordMetric,
  getPerformanceReport,
  resetPerformanceMetrics,
  printPerformanceReport,
  downloadPerformanceReport,
} from "./performanceMonitor.js";

let observer = null;

function recordLongTasks(entries) {
  for (const entry of entries) {
    if (
      entry.duration >=
      PERFORMANCE_CONFIG.longTaskMs
    ) {
      recordMetric(
        "browser:long-task",
        entry.duration,
        {
          startTime: entry.startTime,
        },
      );
    }
  }
}

export function initializePerformanceMonitoring() {
  if (
    !PERFORMANCE_ENABLED ||
    typeof window === "undefined"
  ) {
    return;
  }

  if (window.__RESUME_PERF__) return;

  // ==========================================
  // LONG TASK OBSERVER
  // ==========================================

  if (
    typeof PerformanceObserver !== "undefined" &&
    PerformanceObserver.supportedEntryTypes?.includes(
      "longtask",
    )
  ) {
    observer = new PerformanceObserver((list) => {
      recordLongTasks(list.getEntries());
    });

    observer.observe({
      type: "longtask",
      buffered: false,
    });
  }

  // ==========================================
  // DEVELOPMENT CONSOLE API
  // ==========================================

  window.__RESUME_PERF__ = Object.freeze({
    report() {
      if (observer) {
        recordLongTasks(observer.takeRecords());
      }

      return getPerformanceReport();
    },

    print() {
      if (observer) {
        recordLongTasks(observer.takeRecords());
      }

      return printPerformanceReport();
    },

    reset() {
      observer?.takeRecords();

      resetPerformanceMetrics();
    },

    download() {
      if (observer) {
        recordLongTasks(observer.takeRecords());
      }

      downloadPerformanceReport();
    },
  });
}

export function stopPerformanceMonitoring() {
  observer?.disconnect();

  observer = null;

  if (typeof window !== "undefined") {
    delete window.__RESUME_PERF__;
  }
}