import { useId } from "react";
import { ChevronDown } from "lucide-react";
import cn from "../../utils/cn.js";

const Select = ({
  label,
  id,
  options = [],
  placeholder = "Select an option",
  error,
  helperText,
  required = false,
  disabled = false,
  className,
  wrapperClassName,
  ...props
}) => {
  const generatedId = useId();
  const selectId = id || generatedId;

  const descriptionId = error
    ? `${selectId}-error`
    : helperText
      ? `${selectId}-helper`
      : undefined;

  return (
    <div className={cn("w-full min-w-0 space-y-1.5", wrapperClassName)}>
      {label && (
        <label
          htmlFor={selectId}
          className="block text-sm font-medium text-slate-700"
        >
          {label}

          {required && <span className="ml-1 text-red-500">*</span>}
        </label>
      )}

      <div className="relative">
        <select
          {...props}
          id={selectId}
          required={required}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={descriptionId}
          className={cn(
            "w-full min-w-0 min-h-11 appearance-none",
            "rounded-lg border border-slate-300",
            "bg-white px-3 py-2.5 pr-10",
            "text-base text-slate-900 outline-none sm:text-sm",
            "focus:border-indigo-500",
            "focus:ring-2 focus:ring-indigo-500/15",
            "disabled:cursor-not-allowed",
            "disabled:bg-slate-100",

            error &&
              "border-red-500 focus:border-red-500 focus:ring-red-500/15",

            className,
          )}
        >
          {placeholder && <option value="">{placeholder}</option>}

          {options.map((option) => {
            const item =
              typeof option === "string"
                ? {
                    label: option,
                    value: option,
                  }
                : option;

            return (
              <option
                key={item.value}
                value={item.value}
                disabled={item.disabled}
              >
                {item.label}
              </option>
            );
          })}
        </select>

        <ChevronDown
          size={17}
          aria-hidden="true"
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500"
        />
      </div>

      {error ? (
        <p id={`${selectId}-error`} className="text-xs text-red-600">
          {error}
        </p>
      ) : helperText ? (
        <p id={`${selectId}-helper`} className="text-xs text-slate-500">
          {helperText}
        </p>
      ) : null}
    </div>
  );
};

export default Select;
