import { createSelector } from "@reduxjs/toolkit";
import { DYNAMIC_SECTIONS, itemSelectors, EMPTY_ITEMS } from "./editorModel.js";

export const selectEditor = (state, editorId) =>
  state.resumeEditor.editors[editorId];

export const selectEditorFields = (state, editorId) =>
  selectEditor(state, editorId)?.fields;

export const selectEditorField = (state, editorId, field) =>
  selectEditorFields(state, editorId)?.[field];

export const selectEditorSection = (state, editorId, section) =>
  selectEditor(state, editorId)?.sections[section];

export const selectEditorItem = (state, editorId, section, id) =>
  selectEditorSection(state, editorId, section)?.entities[id];

export const selectEditorSectionIds = (state, editorId, section) =>
  selectEditorSection(state, editorId, section)?.ids ?? EMPTY_ITEMS;

export const selectEditorSectionItems = createSelector(
  [selectEditorSection],
  (section) => section ? itemSelectors.selectAll(section) : EMPTY_ITEMS,
);

const sectionInputs = DYNAMIC_SECTIONS.map(
  (section) => (state, editorId) => selectEditorSectionItems(state, editorId, section),
);

// Canonical array-shaped resume is derived, never maintained as a second
// mutable copy. Save/dirty metadata changes do not recompute it.
export const selectEditorResume = createSelector(
  [selectEditorFields, ...sectionInputs],
  (fields, ...sections) => fields
    ? {
        ...fields,
        ...Object.fromEntries(DYNAMIC_SECTIONS.map((section, index) => [section, sections[index]])),
      }
    : null,
);

export const selectEditorVersion = (state, editorId) =>
  selectEditor(state, editorId)?.editVersion ?? 0;

export const selectEditorDirty = (state, editorId) => {
  const entry = selectEditor(state, editorId);
  return Boolean(entry && entry.editVersion !== entry.savedVersion);
};
