import {
  useState,
} from "react";

import {
  Plus,
} from "lucide-react";

import Button from "../../src/components/common/Button.jsx";
import EmptyState from "../../src/components/common/EmptyState.jsx";
import ConfirmDialog from "../../src/components/common/ConfirmDialog.jsx";

import useSectionItems from "../../src/hooks/useSectionItems.js";

import FormItemCard from "../../src/components/builder/fields/FormItemCard.jsx";

const RepeatableSection = ({
  section,
  itemLabel,
  emptyTitle,
  emptyDescription,
  emptyIcon,
  getSubtitle,
  renderItem,
}) => {
  const {
    items,
    limit,
    canAdd,
    add,
    update,
    remove,
    moveUp,
    moveDown,
  } = useSectionItems(section);

  const [deleteTarget, setDeleteTarget] =
    useState(null);

  const handleDelete = () => {
    if (!deleteTarget) return;

    remove(deleteTarget.id);

    setDeleteTarget(null);
  };

  return (
    <div className="space-y-4">

      {items.length === 0 ? (
        <EmptyState
          icon={emptyIcon}
          title={emptyTitle}
          description={emptyDescription}
          actionLabel={`Add ${itemLabel}`}
          actionIcon={<Plus size={16} />}
          onAction={() => add()}
        />
      ) : (
        <>

          {items.map((item, index) => (
            <FormItemCard
              key={item.id}
              title={`${itemLabel} ${index + 1}`}
              subtitle={getSubtitle?.(item)}
              index={index}
              total={items.length}
              onMoveUp={() => moveUp(index)}
              onMoveDown={() => moveDown(index)}
              onRemove={() => setDeleteTarget(item)}
            >

              {renderItem(
                item,

                (changes) =>
                  update(item.id, changes)
              )}

            </FormItemCard>
          ))}

          <Button
            variant="outline"
            fullWidth
            disabled={!canAdd}
            leftIcon={<Plus size={18} />}
            className="min-h-12 border-dashed border-indigo-300 text-indigo-600 hover:bg-indigo-50"
            onClick={() => add()}
          >
            Add Another {itemLabel}
          </Button>

        </>
      )}

      <p className="text-right text-xs text-slate-400">
        {items.length}/{limit} entries
      </p>

      {deleteTarget && (
        <ConfirmDialog
          open
          title={`Delete ${itemLabel}?`}
          description="This entry will be removed from your current resume."
          confirmText="Delete Entry"
          onClose={() =>
            setDeleteTarget(null)
          }
          onConfirm={handleDelete}
        />
      )}

    </div>
  );
};

export default RepeatableSection;