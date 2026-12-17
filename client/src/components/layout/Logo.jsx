import { Link } from "react-router";
import { FileText } from "lucide-react";
import cn from "../../utils/cn.js";

const Logo = ({
  className,
  light = false,
}) => {
  return (
    <Link
      to="/"
      aria-label="ResumeAI home"
      className={cn(
        "inline-flex shrink-0 items-center gap-2.5",
        className
      )}
    >
      <span className="flex size-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
        <FileText
          size={23}
          strokeWidth={2}
          aria-hidden="true"
        />
      </span>

      <span
        className={cn(
          "text-xl font-bold tracking-tight",
          light
            ? "text-white"
            : "text-slate-900"
        )}
      >
        Resume

        <span
          className={
            light
              ? "text-indigo-300"
              : "text-indigo-600"
          }
        >
          AI
        </span>
      </span>
    </Link>
  );
};

export default Logo;