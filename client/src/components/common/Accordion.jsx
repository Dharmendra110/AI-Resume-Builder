import { useId, useState } from "react";
import { ChevronDown } from "lucide-react";
import cn from "../../utils/cn.js";

const Accordion = ({
  title,
  description,
  icon,
  children,
  defaultOpen = false,
  open,
  onOpenChange,
  className,
  contentClassName,
}) => {
  const id = useId();

  const [internalOpen, setInternalOpen] =
    useState(defaultOpen);

  const isControlled = open !== undefined;

  const isOpen = isControlled
    ? open
    : internalOpen;

  const handleToggle = () => {
    const nextValue = !isOpen;

    if (!isControlled) {
      setInternalOpen(nextValue);
    }

    onOpenChange?.(nextValue);
  };

  return (
    <section
      className={cn(
        "overflow-hidden rounded-xl",
        "border border-slate-200 bg-white",
        className
      )}
    >
      <h3>
        <button
          id={`${id}-trigger`}
          type="button"
          aria-expanded={isOpen}
          aria-controls={`${id}-content`}
          onClick={handleToggle}
          className={cn(
            "flex w-full items-center gap-3",
            "p-4 text-left transition-colors",
            "cursor-pointer hover:bg-slate-50",
            "focus-visible:outline-2",
            "focus-visible:outline-indigo-500",
            "focus-visible:-outline-offset-2"
          )}
        >
          {icon && (
            <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
              {icon}
            </span>
          )}

          <span className="min-w-0 flex-1">
            <span className="block text-sm font-semibold text-slate-900 sm:text-base">
              {title}
            </span>

            {description && (
              <span className="mt-0.5 block text-xs font-normal text-slate-500">
                {description}
              </span>
            )}
          </span>

          <ChevronDown
            size={20}
            aria-hidden="true"
            className={cn(
              "shrink-0 text-slate-500",
              "transition-transform duration-200",
              isOpen && "rotate-180"
            )}
          />
        </button>
      </h3>

      <div
        id={`${id}-content`}
        role="region"
        aria-labelledby={`${id}-trigger`}
        hidden={!isOpen}
        className={cn(
          "border-t border-slate-100 p-4",
          contentClassName
        )}
      >
        {children}
      </div>
    </section>
  );
};

export default Accordion;