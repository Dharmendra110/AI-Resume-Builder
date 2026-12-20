import { createDefaultResume } from "../constants/defaultResume.js";
import { toLegacyResume } from "../utils/legacyResume.js";

// Backward-compatible reset sentinel. There is intentionally no data Context.
export const defaultResumeData = toLegacyResume(createDefaultResume());
