import { memo, useCallback, useState } from "react";

import { Plus } from "lucide-react";

import Button from "../../common/Button.jsx";
import EmptyState from "../../common/EmptyState.jsx";
import ConfirmDialog from "../../common/ConfirmDialog.jsx";

import useSectionRows from "../../../hooks/useSectionRows.js";

import RepeatableItemRow from "./RepeatableItemRow.jsx";

const RepeatableSection = ({
  section,
  itemLabel,
  emptyTitle,
  emptyDescription,
  emptyIcon,
  getSubtitle,
  renderItem,
}) => {
  const { ids, limit, canAdd, add, remove, move } = useSectionRows(section);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const handleDelete = useCallback(() => {
    if (!deleteTarget) return;
    remove(deleteTarget);
    setDeleteTarget(null);
  }, [deleteTarget, remove]);

  return (
    <div className="space-y-4">
      {ids.length === 0 ? (
        <EmptyState
          icon={emptyIcon}
          title={emptyTitle}
          description={emptyDescription}
          actionLabel={`Add ${itemLabel}`}
          actionIcon={<Plus size={16} />}
          onAction={add}
        />
      ) : (
        <>
          {ids.map((id, index) => (
            <RepeatableItemRow
              key={id}
              id={id}
              section={section}
              index={index}
              total={ids.length}
              itemLabel={itemLabel}
              getSubtitle={getSubtitle}
              renderItem={renderItem}
              move={move}
              onDelete={setDeleteTarget}
            />
          ))}

          <Button
            variant="outline"
            fullWidth
            disabled={!canAdd}
            leftIcon={<Plus size={18} />}
            className="min-h-12 border-dashed border-indigo-300 text-indigo-600 hover:bg-indigo-50"
            onClick={add}
          >
            Add Another {itemLabel}
          </Button>
        </>
      )}

      <p className="text-right text-xs text-slate-400">
        {ids.length}/{limit} entries
      </p>

      {deleteTarget && (
        <ConfirmDialog
          open
          title={`Delete ${itemLabel}?`}
          description="This entry will be removed from your current resume."
          confirmText="Delete Entry"
          onClose={() => setDeleteTarget(null)}
          onConfirm={handleDelete}
        />
      )}
    </div>
  );
};

export default memo(RepeatableSection);
