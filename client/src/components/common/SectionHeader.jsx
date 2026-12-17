import cn from "../../utils/cn.js";

const SectionHeader = ({
  title,
  description,
  icon,
  action,
  headingLevel = 2,
  className,
}) => {
  const Heading = `h${Math.min(
    6,
    Math.max(1, Number(headingLevel) || 2)
  )}`;

  return (
    <div
      className={cn(
        "flex flex-col gap-4",
        "sm:flex-row sm:items-center",
        "sm:justify-between",
        className
      )}
    >
      <div className="flex min-w-0 items-start gap-3">
        {icon && (
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            {icon}
          </div>
        )}

        <div className="min-w-0">
          <Heading className="text-lg font-semibold text-slate-900 sm:text-xl">
            {title}
          </Heading>

          {description && (
            <p className="mt-1 text-sm text-slate-500">
              {description}
            </p>
          )}
        </div>
      </div>

      {action && (
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {action}
        </div>
      )}
    </div>
  );
};

export default SectionHeader;