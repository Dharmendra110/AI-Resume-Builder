import { LoaderCircle } from "lucide-react";

import cn from "../../utils/cn.js";

const variants = {
  primary: "border-transparent bg-indigo-600 text-white hover:bg-indigo-700",

  secondary:
    "border-transparent bg-slate-100 text-slate-700 hover:bg-slate-200",

  outline: "border-slate-300 bg-white text-slate-700 hover:bg-slate-50",

  ghost: "border-transparent text-slate-600 hover:bg-slate-100",

  danger: "border-transparent bg-red-600 text-white hover:bg-red-700",

  success: "border-transparent bg-green-600 text-white hover:bg-green-700",
};

const sizes = {
  sm: "min-h-9 px-3 py-1.5 text-xs",

  md: "min-h-10 px-4 py-2 text-sm",

  lg: "min-h-12 px-6 py-3 text-base",

  icon: "size-10 shrink-0 p-0",
};

const Button = ({
  children,
  variant = "primary",
  size = "md",
  type = "button",

  loading = false,
  loadingText,

  disabled = false,
  fullWidth = false,

  leftIcon,
  rightIcon,

  className,

  ...props
}) => {
  return (
    <button
      {...props}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading}
      className={cn(
        "inline-flex min-w-0 items-center justify-center gap-2",
        "rounded-lg border font-medium leading-tight",
        "select-none transition-colors",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500",
        "disabled:cursor-not-allowed disabled:opacity-50",

        variants[variant] || variants.primary,

        sizes[size] || sizes.md,

        fullWidth && "w-full",

        className,
      )}
    >
      {loading ? (
        <LoaderCircle
          size={16}
          className="shrink-0 animate-spin"
          aria-hidden="true"
        />
      ) : leftIcon ? (
        <span aria-hidden="true" className="inline-flex shrink-0">
          {leftIcon}
        </span>
      ) : null}

      {loading && loadingText ? loadingText : children}

      {!loading && rightIcon && (
        <span aria-hidden="true" className="inline-flex shrink-0">
          {rightIcon}
        </span>
      )}
    </button>
  );
};

export default Button;
