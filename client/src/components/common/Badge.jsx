import cn from "../../utils/cn.js";

const variants = {
  default: "bg-slate-100 text-slate-700",

  primary: "bg-indigo-50 text-indigo-700",

  success: "bg-green-50 text-green-700",

  warning: "bg-amber-50 text-amber-700",

  danger: "bg-red-50 text-red-700",

  outline:
    "border border-slate-300 text-slate-600",
};

const Badge = ({
  children,
  variant = "default",
  icon,
  dot = false,
  className,
}) => {
  return (
    <span
      className={cn(
        "inline-flex w-fit items-center gap-1.5",
        "rounded-full px-2.5 py-1",
        "text-xs font-medium",
        variants[variant] || variants.default,
        className
      )}
    >
      {dot && (
        <span
          aria-hidden="true"
          className="size-1.5 rounded-full bg-current"
        />
      )}

      {icon}

      {children}
    </span>
  );
};

export default Badge;