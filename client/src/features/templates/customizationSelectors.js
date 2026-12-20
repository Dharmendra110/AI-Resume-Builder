import { createSelector } from "@reduxjs/toolkit";
import { shallowEqual } from "react-redux";
import { selectEditorField, selectEditorSectionItems } from "../editor/resumeEditorSelectors.js";
import { DYNAMIC_SECTIONS } from "../editor/editorModel.js";
import { getTemplateById } from "../../constants/templates.js";
import { toLegacyTemplate } from "../../utils/legacyResume.js";
import {
  sanitizeCustomization, sanitizeSectionOrder, sanitizeHiddenSections, getTemplateCustomization,
} from "../../utils/customizationUtils.js";
import { hasSectionData } from "../../utils/resumeRendering.js";

const field = (name) => (state, id) => selectEditorField(state, id, name);
const selectRawSettings = field("customization");
const selectRawOrder = field("sectionOrder");
const selectRawHidden = field("hiddenSections");
const selectResumeType = field("resumeType");
export const selectTemplateId = field("template");

export const selectCustomization = createSelector(
  [selectRawSettings], (settings) => sanitizeCustomization(settings),
);
export const selectSelectedTemplate = createSelector(
  [selectTemplateId], (id) => getTemplateById(id),
);
export const selectLegacyTemplate = createSelector(
  [selectTemplateId], (id) => toLegacyTemplate(id),
);
export const selectTemplateDefaults = createSelector(
  [selectTemplateId], (id) => getTemplateCustomization(id),
);
export const selectIsCustomized = createSelector(
  [selectCustomization, selectTemplateDefaults],
  (settings, defaults) => Object.keys(defaults).some((key) => settings[key] !== defaults[key]),
);

export const selectTypography = createSelector(
  [
    (state, id) => selectCustomization(state, id).fontFamily,
    (state, id) => selectCustomization(state, id).fontSize,
    (state, id) => selectCustomization(state, id).lineHeight,
  ],
  (fontFamily, fontSize, lineHeight) => ({ fontFamily, fontSize, lineHeight }),
);
export const selectAccentColor = (state, id) => selectCustomization(state, id).accentColor;
export const selectSpacing = createSelector(
  [
    (state, id) => selectCustomization(state, id).fontSize,
    (state, id) => selectCustomization(state, id).lineHeight,
    (state, id) => selectCustomization(state, id).sectionSpacing,
    (state, id) => selectCustomization(state, id).pageMargin,
  ],
  (fontSize, lineHeight, sectionSpacing, pageMargin) => ({
    fontSize, lineHeight, sectionSpacing, pageMargin,
  }),
);

export const selectSectionOrder = createSelector(
  [selectRawOrder, selectResumeType], sanitizeSectionOrder,
);
export const selectHiddenSections = createSelector(
  [selectRawHidden, selectResumeType], sanitizeHiddenSections,
);

const contentKeys = ["personalInfo", "summary", "skills", ...DYNAMIC_SECTIONS];
export const selectSectionContentFlags = createSelector(
  [
    field("personalInfo"), field("summary"), field("skills"),
    ...DYNAMIC_SECTIONS.map((section) => (state, id) => selectEditorSectionItems(state, id, section)),
  ],
  (...values) => {
    const resume = Object.fromEntries(contentKeys.map((key, index) => [key, values[index]]));
    return Object.fromEntries(contentKeys.map((key) => [key, hasSectionData(resume, key)]));
  },
  { memoizeOptions: { resultEqualityCheck: shallowEqual } },
);

