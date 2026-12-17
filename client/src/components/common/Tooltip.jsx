import { useId, useState } from "react";
import cn from "../../utils/cn.js";

const positions = {
  top: "bottom-full left-1/2 mb-2 -translate-x-1/2",

  bottom: "top-full left-1/2 mt-2 -translate-x-1/2",

  left: "right-full top-1/2 mr-2 -translate-y-1/2",

  right: "left-full top-1/2 ml-2 -translate-y-1/2",
};

const Tooltip = ({
  content,
  children,
  position = "top",
  className,
}) => {
  const id = useId();

  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [dismissed, setDismissed] =
    useState(false);

  const visible =
    (hovered || focused) && !dismissed;

  return (
    <span
      className={cn(
        "relative inline-flex",
        className
      )}
      onMouseEnter={() => {
        setHovered(true);
        setDismissed(false);
      }}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => {
        setFocused(true);
        setDismissed(false);
      }}
      onBlur={(e) => {
        if (
          !e.currentTarget.contains(
            e.relatedTarget
          )
        ) {
          setFocused(false);
        }
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          setDismissed(true);
        }
      }}
    >
      {typeof children === "function"
        ? children(id)
        : children}

      <span
        id={id}
        role="tooltip"
        className={cn(
          "pointer-events-none absolute z-50",
          "w-max max-w-56 rounded-md",
          "bg-slate-900 px-2.5 py-1.5",
          "text-xs font-medium text-white",
          "shadow-lg transition-opacity",
          positions[position] || positions.top,
          visible
            ? "opacity-100"
            : "opacity-0"
        )}
      >
        {content}
      </span>
    </span>
  );
};

export default Tooltip;