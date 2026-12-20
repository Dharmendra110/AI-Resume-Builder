export const PERFORMANCE_ENABLED =
  import.meta.env?.VITE_PERFORMANCE === "true";

export const PERFORMANCE_CONFIG = Object.freeze({
  maxSamples: 10000,

  slowRenderMs: 16.67,

  slowPaginationMs: 50,

  slowRequestMs: 1000,

  longTaskMs: 50,
});