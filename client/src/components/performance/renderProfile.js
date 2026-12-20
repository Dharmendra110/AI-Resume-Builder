// Dev-only, opt-in. No resume IDs, field values, network calls or Redux writes.
export const profilingEnabled = Boolean(import.meta.env?.DEV && import.meta.env?.VITE_RENDER_PROFILING === "1");
const stats = new Map();

export function recordRenderProfile(id, phase, actualDuration, baseDuration) {
  const entry = stats.get(id) ?? { commits: 0, mounts: 0, updates: 0, actualMs: 0, baseMs: 0 };
  entry.commits += 1;
  if (phase === "mount") entry.mounts += 1;
  else entry.updates += 1;
  entry.actualMs += actualDuration;
  entry.baseMs += baseDuration;
  stats.set(id, entry);
}

export function readRenderProfile() {
  return Object.fromEntries([...stats].map(([key, value]) => [key, { ...value }]));
}

export function resetRenderProfile() {
  stats.clear();
}
