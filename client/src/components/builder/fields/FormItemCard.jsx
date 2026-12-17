import { ArrowUp, ArrowDown, Trash2 } from "lucide-react";

import Button from "../../common/Button.jsx";

const FormItemCard = ({
  title,
  subtitle,
  index,
  total,
  children,
  onMoveUp,
  onMoveDown,
  onRemove,
}) => {
  return (
    <article className="@container min-w-0 rounded-xl border border-slate-200 bg-white shadow-sm">
      {/* Card Header */}

      <header className="flex min-w-0 flex-wrap items-center justify-between gap-3 rounded-t-xl border-b border-slate-100 bg-slate-50/70 p-3 sm:p-4">
        <div className="min-w-0 flex-1">
          <h3 className="break-words text-sm font-semibold text-slate-900">
            {title}
          </h3>

          {subtitle && (
            <p className="mt-1 truncate text-xs text-slate-500">{subtitle}</p>
          )}
        </div>

        {/* Item Action Buttons */}

        <div className="flex shrink-0 items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="size-9"
            aria-label={`Move ${title} up`}
            disabled={index === 0}
            onClick={onMoveUp}
          >
            <ArrowUp size={16} />
          </Button>

          <Button
            variant="ghost"
            size="icon"
            className="size-9"
            aria-label={`Move ${title} down`}
            disabled={index === total - 1}
            onClick={onMoveDown}
          >
            <ArrowDown size={16} />
          </Button>

          <Button
            variant="ghost"
            size="icon"
            className="size-9 text-red-500 hover:bg-red-50 hover:text-red-600"
            aria-label={`Delete ${title}`}
            onClick={onRemove}
          >
            <Trash2 size={16} />
          </Button>
        </div>
      </header>

      {/* Card Body */}

      <div className="min-w-0 space-y-4 p-3 @min-[480px]:p-5">{children}</div>
    </article>
  );
};

export default FormItemCard;
