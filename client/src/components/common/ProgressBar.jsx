import cn from "../../utils/cn.js";

const variants = {
  primary: "bg-indigo-600",
  success: "bg-green-500",
  warning: "bg-amber-500",
  danger: "bg-red-500",
};

const sizes = {
  sm: "h-1.5",
  md: "h-2.5",
  lg: "h-4",
};

const ProgressBar = ({
  value = 0,
  label,
  variant = "primary",
  size = "md",
  showValue = true,
  className,
}) => {
  const number = Number(value);

  const percentage = Number.isFinite(number)
    ? Math.min(100, Math.max(0, number))
    : 0;

  return (
    <div className={cn("w-full space-y-2", className)}>
      {(label || showValue) && (
        <div className="flex items-center justify-between gap-2">
          {label && (
            <span className="text-sm font-medium text-slate-700">
              {label}
            </span>
          )}

          {showValue && (
            <span className="ml-auto text-sm font-semibold text-slate-900">
              {Math.round(percentage)}%
            </span>
          )}
        </div>
      )}

      <div
        role="progressbar"
        aria-label={label || "Progress"}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percentage}
        className={cn(
          "w-full overflow-hidden",
          "rounded-full bg-slate-200",
          sizes[size] || sizes.md
        )}
      >
        <div
          className={cn(
            "h-full rounded-full",
            "transition-[width] duration-300",
            "motion-reduce:transition-none",
            variants[variant] ||
              variants.primary
          )}
          style={{
            width: `${percentage}%`,
          }}
        />
      </div>
    </div>
  );
};

export default ProgressBar;