// Explicit boundaries for stable large libraries and the shared renderer.
// Keep route-specific icons and AI/ATS logic in Rollup's automatic chunks.
export function manualChunks(moduleId) {
  const id = moduleId.replaceAll("\\", "/");
  if (id.includes("/node_modules/")) {
    if (/\/node_modules\/(react|react-dom|scheduler)\//.test(id)) return "vendor-core";
    if (/\/node_modules\/(@reduxjs\/toolkit|react-redux|redux|redux-thunk|reselect|immer|use-sync-external-store)\//.test(id)) return "vendor-core";
    if (/\/node_modules\/react-router(?:-dom)?\//.test(id)) return "vendor-core";
  }
  if (id.includes("/src/components/resume/") && !id.includes("/src/components/resume/pagination/")) {
    return "resume-renderer";
  }
  return undefined;
}
