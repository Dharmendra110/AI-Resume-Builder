import { createEntityAdapter } from "@reduxjs/toolkit";
import {
  createEducation, createExperience, createProject, createCertification,
  createLanguage, createAchievement,
} from "../../constants/defaultResume.js";

export const SECTION_FACTORIES = Object.freeze({
  education: createEducation,
  experience: createExperience,
  projects: createProject,
  certifications: createCertification,
  languages: createLanguage,
  achievements: createAchievement,
});

export const DYNAMIC_SECTIONS = Object.keys(SECTION_FACTORIES);
export const SKILL_TYPES = ["technical", "soft", "tools"];
export const editorAdapter = createEntityAdapter({ selectId: (item) => item.id });
export const itemSelectors = editorAdapter.getSelectors();
export const EMPTY_ITEMS = Object.freeze([]);

export function isDynamicSection(section) {
  return Object.hasOwn(SECTION_FACTORIES, section);
}

// Only canonical JSON-like resume values are accepted here. No functions,
// AbortControllers, server cache records or Immer drafts are stored in actions.
export function splitResume(resume) {
  const fields = { ...resume };
  const sections = {};

  for (const section of DYNAMIC_SECTIONS) {
    sections[section] = editorAdapter.setAll(
      editorAdapter.getInitialState(), resume[section] ?? [],
    );
    delete fields[section];
  }

  return { fields, sections };
}

export function sameValue(left, right) {
  if (Object.is(left, right)) return true;
  if (!left || !right || typeof left !== "object" || typeof right !== "object") {
    return false;
  }
  if (Array.isArray(left) !== Array.isArray(right)) return false;
  if (Array.isArray(left) && left.length !== right.length) return false;

  const keys = Object.keys(left);
  return keys.length === Object.keys(right).length &&
    keys.every((key) => Object.hasOwn(right, key) && sameValue(left[key], right[key]));
}

// Called outside reducers; unchanged canonical branches are never dispatched.
export function diffResume(previous, next) {
  return Object.fromEntries(
    Object.keys(previous)
      .filter((key) => Object.hasOwn(next, key) && !sameValue(previous[key], next[key]))
      .map((key) => [key, next[key]]),
  );
}
