import cn from "../../utils/cn.js";

const SectionTitle = ({
  eyebrow,
  title,
  description,
  align = "center",
  className,
}) => {
  return (
    <div
      className={cn(
        "mb-10 max-w-3xl sm:mb-14",

        align === "center"
          ? "mx-auto text-center"
          : "text-left",

        className
      )}
    >
      {eyebrow && (
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-indigo-600">
          {eyebrow}
        </p>
      )}

      <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
        {title}
      </h2>

      {description && (
        <p className="mt-4 text-base leading-relaxed text-slate-500 sm:text-lg">
          {description}
        </p>
      )}
    </div>
  );
};

export default SectionTitle;