import { Profiler } from "react";
import { profilingEnabled, recordRenderProfile, readRenderProfile, resetRenderProfile } from "./renderProfile.js";

if (profilingEnabled && typeof window !== "undefined") {
  window.__resumeRenderProfile = { read: readRenderProfile, reset: resetRenderProfile };
}

export default function RenderProfile({ name, children }) {
  if (!profilingEnabled) return children;
  return <Profiler id={name} onRender={recordRenderProfile}>{children}</Profiler>;
}
