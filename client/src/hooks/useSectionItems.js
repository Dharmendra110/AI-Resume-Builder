import { useMemo } from "react";
import { FORM_LIMITS } from "../constants/formOptions.js";
import { useEditorSection, useEditorCommands } from "./useEditorState.js";

export default function useSectionItems(section) {
  const items = useEditorSection(section);
  const commands = useEditorCommands();
  const limit = FORM_LIMITS[section] ?? 20;
  const canAdd = items.length < limit;

  return useMemo(
    () => ({
      items,
      limit,
      canAdd,
      // The command also checks the latest count, not just this render.
      add: (values = {}) => commands.addSectionItem(section, values),
      update: (id, changes) => commands.updateSectionItem(section, id, changes),
      remove: (id) => commands.deleteSectionItem(section, id),
      moveUp: (index) =>
        commands.reorderSectionItems(section, index, index - 1),
      moveDown: (index) =>
        commands.reorderSectionItems(section, index, index + 1),
    }),
    [items, limit, canAdd, commands, section],
  );
}
