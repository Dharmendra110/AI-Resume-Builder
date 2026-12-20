import { memo, useCallback } from "react";
import { useEditorCommands, useEditorItem } from "../../../hooks/useEditorState.js";
import FormItemCard from "./FormItemCard.jsx";
import RenderProfile from "../../performance/RenderProfile.jsx";

const RepeatableItemRow = memo(function RepeatableItemRow({
  section, id, index, total, itemLabel, getSubtitle, renderItem, move, onDelete,
}) {
  const item = useEditorItem(section, id);
  const commands = useEditorCommands();
  const update = useCallback((changes) => commands.updateSectionItem(section, id, changes), [commands, section, id]);
  const up = useCallback(() => move(id, -1), [move, id]);
  const down = useCallback(() => move(id, 1), [move, id]);
  const remove = useCallback(() => onDelete(id), [onDelete, id]);

  // A row can briefly observe removal before its parent unmounts it.
  if (!item) return null;
  return (
    <RenderProfile name={`row:${section}`}>
      <FormItemCard title={`${itemLabel} ${index + 1}`} subtitle={getSubtitle?.(item)}
        index={index} total={total} onMoveUp={up} onMoveDown={down} onRemove={remove}>
        {renderItem(item, update)}
      </FormItemCard>
    </RenderProfile>
  );
});
export default RepeatableItemRow;
