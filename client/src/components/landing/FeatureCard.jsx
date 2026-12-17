import cn from "../../utils/cn.js";

const colorStyles = {
  violet: "bg-violet-50 text-violet-600",
  emerald: "bg-emerald-50 text-emerald-600",
  blue: "bg-blue-50 text-blue-600",
  amber: "bg-amber-50 text-amber-600",
  rose: "bg-rose-50 text-rose-600",
  indigo: "bg-indigo-50 text-indigo-600",
};

const FeatureCard = ({
  feature,
}) => {
  const {
    icon: Icon,
    title,
    description,
    color,
  } = feature;

  return (
    <article className="group h-full rounded-2xl border border-slate-200 bg-white p-6 transition-all duration-300 hover:border-indigo-200 hover:shadow-lg hover:shadow-indigo-100/50 motion-safe:hover:-translate-y-1 sm:p-7">

      <div
        className={cn(
          "mb-5 flex size-13 items-center justify-center rounded-xl",

          colorStyles[color] ||
            colorStyles.indigo
        )}
      >
        <Icon
          size={25}
          strokeWidth={1.8}
          aria-hidden="true"
        />
      </div>

      <h3 className="text-lg font-semibold text-slate-900">
        {title}
      </h3>

      <p className="mt-3 text-sm leading-relaxed text-slate-500">
        {description}
      </p>

    </article>
  );
};

export default FeatureCard;