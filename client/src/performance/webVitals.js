const SUPPORTED = new Set(["CLS", "INP", "LCP", "FCP", "TTFB"]);

export function summarizeVital(metric) {
  if (!SUPPORTED.has(metric.name) || !Number.isFinite(metric.value)) {
    return null;
  }
  return {
    name: metric.name,
    value: Math.round(metric.value * 1000) / 1000,
    rating: metric.rating,
    unit: metric.name === "CLS" ? "unitless" : "ms",
  };
}

let started = false;

// Explicit opt-in local diagnostics. No network, URLs, selectors or resume data.
export async function startWebVitals() {
  if (started || import.meta.env.VITE_WEB_VITALS !== "true") return;
  started = true;
  try {
    const { onCLS, onINP, onLCP, onFCP, onTTFB } = await import("web-vitals");
    const report = (metric) => {
      const result = summarizeVital(metric);
      if (result) console.info("[Web Vitals]", result);
    };
    for (const observe of [onCLS, onINP, onLCP, onFCP, onTTFB]) {
      observe(report, { reportAllChanges: true });
    }
  } catch {
    // Metrics are optional and must never prevent the editor from loading.
    console.warn("Web Vitals diagnostics unavailable.");
  }
}
