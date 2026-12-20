import { useContext, useMemo } from "react";
import { useSelector, useStore } from "react-redux";
import { EditorScopeContext } from "../features/editor/editorScopeContext.js";
import { createEditorCommands } from "../features/editor/editorCommands.js";
import {
  selectEditorResume, selectEditorField, selectEditorSectionItems,
  selectEditorSectionIds, selectEditorItem, selectEditorDirty,
} from "../features/editor/resumeEditorSelectors.js";

export function useEditorScope() {
  const scope = useContext(EditorScopeContext);
  if (!scope) throw new Error("Resume hooks must be used within ResumeProvider.");
  return scope;
}

export function useEditorResume() {
  const { editorId } = useEditorScope();
  return useSelector((state) => selectEditorResume(state, editorId));
}

export function useEditorField(field) {
  const { editorId } = useEditorScope();
  return useSelector((state) => selectEditorField(state, editorId, field));
}

export function useEditorSection(section) {
  const { editorId } = useEditorScope();
  return useSelector((state) => selectEditorSectionItems(state, editorId, section));
}

export function useEditorSectionIds(section) {
  const { editorId } = useEditorScope();
  return useSelector((state) => selectEditorSectionIds(state, editorId, section));
}

export function useEditorItem(section, id) {
  const { editorId } = useEditorScope();
  return useSelector((state) => selectEditorItem(state, editorId, section, id));
}

export function useEditorDirty() {
  const { editorId } = useEditorScope();
  return useSelector((state) => selectEditorDirty(state, editorId));
}

export function useEditorCommands() {
  const { editorId } = useEditorScope();
  const store = useStore();
  return useMemo(() => createEditorCommands(store, editorId), [store, editorId]);
}
