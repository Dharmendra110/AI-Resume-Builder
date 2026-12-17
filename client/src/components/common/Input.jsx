import { useId } from "react";
import cn from "../../utils/cn.js";

const Input = ({
  label,
  id,
  type = "text",
  error,
  helperText,
  required = false,
  disabled = false,
  leftIcon,
  rightIcon,
  className,
  wrapperClassName,
  ...props
}) => {
  const generatedId = useId();
  const inputId = id || generatedId;

  const descriptionId = error
    ? `${inputId}-error`
    : helperText
      ? `${inputId}-helper`
      : undefined;

  return (
    <div className={cn("w-full min-w-0 space-y-1.5", wrapperClassName)}>
      {label && (
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-slate-700"
        >
          {label}

          {required && <span className="ml-1 text-red-500">*</span>}
        </label>
      )}

      <div className="relative">
        {leftIcon && (
          <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-slate-400">
            {leftIcon}
          </span>
        )}

        <input
          {...props}
          id={inputId}
          type={type}
          required={required}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={
            [props["aria-describedby"], descriptionId]
              .filter(Boolean)
              .join(" ") || undefined
          }
          className={cn(
            "w-full min-w-0 min-h-11 rounded-lg",
            "border border-slate-300 bg-white",
            "px-3 py-2.5 text-base text-slate-900 sm:text-sm",
            "placeholder:text-slate-400",
            "outline-none transition-colors",
            "focus:border-indigo-500",
            "focus:ring-2 focus:ring-indigo-500/15",
            "disabled:cursor-not-allowed",
            "disabled:bg-slate-100",
            "disabled:text-slate-500",

            leftIcon && "pl-10",
            rightIcon && "pr-10",

            error &&
              "border-red-500 focus:border-red-500 focus:ring-red-500/15",

            className,
          )}
        />

        {rightIcon && (
          <span className="absolute inset-y-0 right-3 flex items-center text-slate-400">
            {rightIcon}
          </span>
        )}
      </div>

      {error ? (
        <p id={`${inputId}-error`} className="text-xs text-red-600">
          {error}
        </p>
      ) : helperText ? (
        <p id={`${inputId}-helper`} className="text-xs text-slate-500">
          {helperText}
        </p>
      ) : null}
    </div>
  );
};

export default Input;
