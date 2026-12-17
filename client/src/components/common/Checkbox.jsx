import { useId } from "react";
import cn from "../../utils/cn.js";

const Checkbox = ({
  label,
  id,
  description,
  error,
  disabled = false,
  className,
  ...props
}) => {
  const generatedId = useId();
  const checkboxId = id || generatedId;

  const descriptionId = [
    description && `${checkboxId}-description`,
    error && `${checkboxId}-error`,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="space-y-1">
      <div
        className={cn(
          "flex items-start gap-3",
          disabled && "opacity-60"
        )}
      >
        <input
          {...props}
          id={checkboxId}
          type="checkbox"
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={
            descriptionId || undefined
          }
          className={cn(
            "mt-0.5 size-4 shrink-0",
            "cursor-pointer accent-indigo-600",
            "rounded border-slate-300",
            "focus-visible:outline-2",
            "focus-visible:outline-offset-2",
            "focus-visible:outline-indigo-500",
            "disabled:cursor-not-allowed",
            className
          )}
        />

        <div>
          <label
            htmlFor={checkboxId}
            className={cn(
              "text-sm font-medium text-slate-700",
              disabled
                ? "cursor-not-allowed"
                : "cursor-pointer"
            )}
          >
            {label}
          </label>

          {description && (
            <p
              id={`${checkboxId}-description`}
              className="mt-0.5 text-xs text-slate-500"
            >
              {description}
            </p>
          )}
        </div>
      </div>

      {error && (
        <p
          id={`${checkboxId}-error`}
          className="text-xs text-red-600"
        >
          {error}
        </p>
      )}
    </div>
  );
};

export default Checkbox;