import { createContext } from "react";

import {
  createDefaultResume,
} from "../constants/defaultResume.js";

import {
  toLegacyResume,
} from "../utils/legacyResume.js";

export const ResumeContext = createContext(null);

export const defaultResumeData =
  toLegacyResume(createDefaultResume());