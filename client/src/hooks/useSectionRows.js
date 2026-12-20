import { useCallback } from "react";
import { useStore } from "react-redux";
import { FORM_LIMITS } from "../constants/formOptions.js";
import { selectEditorSectionIds } from "../features/editor/resumeEditorSelectors.js";
import { useEditorCommands, useEditorScope, useEditorSectionIds } from "./useEditorState.js";

export default function useSectionRows(section) {
  const ids = useEditorSectionIds(section);
  const { editorId } = useEditorScope();
  const store = useStore();
  const commands = useEditorCommands();
  const limit = FORM_LIMITS[section] ?? 20;
  const add = useCallback(() => commands.addSectionItem(section), [commands, section]);
  const remove = useCallback((id) => commands.deleteSectionItem(section, id), [commands, section]);
  const move = useCallback((id, delta) => {
    const current = selectEditorSectionIds(store.getState(), editorId, section);
    const index = current.indexOf(id);
    if (index < 0 || ![-1, 1].includes(delta)) return false;
    return commands.reorderSectionItems(section, index, index + delta);
  }, [store, editorId, section, commands]);
  return { ids, limit, canAdd: ids.length < limit, add, remove, move };
}
