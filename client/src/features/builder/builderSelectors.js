import { createSelector } from "@reduxjs/toolkit";
import { shallowEqual } from "react-redux";
import { selectEditorField, selectEditorSectionItems } from "../editor/resumeEditorSelectors.js";
import { DYNAMIC_SECTIONS } from "../editor/editorModel.js";
import { getBuilderSections, hasSectionContent } from "../../utils/builderUtils.js";
import { getCompletion } from "../../utils/dashboardUtils.js";

const field = (key) => (state, id) => selectEditorField(state, id, key);

export const selectBuilderSections = createSelector(
  [field("sectionOrder"), field("resumeType")],
  (sectionOrder, resumeType) => getBuilderSections({ sectionOrder, resumeType }),
);

const keys = ["personalInfo", "summary", "skills", ...DYNAMIC_SECTIONS];
const contentInputs = [
  field("personalInfo"), field("summary"), field("skills"),
  ...DYNAMIC_SECTIONS.map((section) => (state, id) => selectEditorSectionItems(state, id, section)),
];

const selectContent = createSelector(contentInputs, (...values) =>
  Object.fromEntries(keys.map((key, index) => [key, values[index]])),
);

// Do not substitute Phase 6 renderability flags: sidebar uses different
// completion semantics (personal info requires full name, email and phone).
export const selectSidebarContentFlags = createSelector(
  [selectContent],
  (resume) => Object.fromEntries(keys.map((key) => [key, hasSectionContent(resume, key)])),
  { memoizeOptions: { resultEqualityCheck: shallowEqual } },
);

export const selectSidebarProgress = createSelector(
  [selectContent, field("resumeType")],
  (content, resumeType) => getCompletion({ ...content, resumeType }),
);

export const selectSkillCategory = (state, id, category) =>
  selectEditorField(state, id, "skills")?.[category];
