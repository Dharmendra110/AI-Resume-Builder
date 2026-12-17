import { FileText } from "lucide-react";

import Button from "./Button.jsx";
import cn from "../../utils/cn.js";

const EmptyState = ({
  icon,
  title = "Nothing to show",
  description,
  actionLabel,
  onAction,
  actionIcon,
  className,
}) => {
  return (
    <div
      className={cn(
        "flex flex-col items-center",
        "justify-center rounded-xl",
        "border border-dashed border-slate-300",
        "bg-white px-5 py-12 text-center",
        className
      )}
    >
      <div className="mb-4 flex size-16 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
        {icon || <FileText size={28} />}
      </div>

      <h3 className="text-lg font-semibold text-slate-900">
        {title}
      </h3>

      {description && (
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-500">
          {description}
        </p>
      )}

      {actionLabel && onAction && (
        <Button
          className="mt-5"
          leftIcon={actionIcon}
          onClick={onAction}
        >
          {actionLabel}
        </Button>
      )}
    </div>
  );
};

export default EmptyState;