import { LoaderCircle } from "lucide-react";

import cn from "../../utils/cn.js";

const sizes = {
  sm: 18,
  md: 28,
  lg: 40,
  xl: 52,
};

const Loader = ({
  size = "md",

  text,
  message,

  fullPage = false,
  fullScreen = false,

  className,
}) => {
  const label = text ?? message ?? "Loading...";

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "flex min-w-0 flex-col items-center justify-center gap-3 p-6",

        (fullPage || fullScreen) && "min-h-dvh",

        className,
      )}
    >
      <LoaderCircle
        size={sizes[size] || sizes.md}
        className="shrink-0 animate-spin text-indigo-600"
        aria-hidden="true"
      />

      <span
        className={cn(
          "text-center text-sm text-slate-500",
          !label && "sr-only",
        )}
      >
        {label || "Loading"}
      </span>
    </div>
  );
};

export default Loader;
