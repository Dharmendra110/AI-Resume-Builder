import { useId } from "react";
import cn from "../../utils/cn.js";

const Textarea = ({
  label,
  id,
  value,
  defaultValue,
  error,
  helperText,
  required = false,
  disabled = false,
  rows = 4,
  maxLength,
  showCount = false,
  className,
  wrapperClassName,
  ...props
}) => {
  const generatedId = useId();
  const textareaId = id || generatedId;

  const descriptionId = error
    ? `${textareaId}-error`
    : helperText
      ? `${textareaId}-helper`
      : undefined;

  const count = String(value ?? "").length;

  return (
    <div className={cn("w-full min-w-0 space-y-1.5", wrapperClassName)}>
      {(label || showCount) && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          {label && (
            <label
              htmlFor={textareaId}
              className="text-sm font-medium text-slate-700"
            >
              {label}

              {required && <span className="ml-1 text-red-500">*</span>}
            </label>
          )}

          {showCount && value !== undefined && (
            <span
              className={cn(
                "ml-auto shrink-0 text-xs tabular-nums text-slate-500",
                maxLength && count >= maxLength && "text-red-600",
              )}
            >
              {count}
              {maxLength ? `/${maxLength}` : ""}
            </span>
          )}
        </div>
      )}

      <textarea
        {...props}
        id={textareaId}
        value={value}
        defaultValue={defaultValue}
        rows={rows}
        maxLength={maxLength}
        required={required}
        disabled={disabled}
        aria-invalid={Boolean(error)}
        aria-describedby={descriptionId}
        className={cn(
          "block w-full min-w-0 resize-y rounded-lg",
          "border border-slate-300 bg-white",
          "px-3 py-2.5 text-base text-slate-900 sm:text-sm",
          "placeholder:text-slate-400",
          "outline-none transition-colors",
          "focus:border-indigo-500",
          "focus:ring-2 focus:ring-indigo-500/15",
          "disabled:cursor-not-allowed",
          "disabled:bg-slate-100",

          error && "border-red-500 focus:border-red-500 focus:ring-red-500/15",

          className,
        )}
      />

      {error ? (
        <p id={`${textareaId}-error`} className="text-xs text-red-600">
          {error}
        </p>
      ) : helperText ? (
        <p id={`${textareaId}-helper`} className="text-xs text-slate-500">
          {helperText}
        </p>
      ) : null}
    </div>
  );
};

export default Textarea;
