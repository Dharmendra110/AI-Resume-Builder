import cn from "../../utils/cn.js";

const colorStyles = {
  indigo: "bg-indigo-50 text-indigo-600",
  amber: "bg-amber-50 text-amber-600",
  emerald: "bg-emerald-50 text-emerald-600",
};

const StatCard = ({
  title,
  value,
  description,
  icon: Icon,
  color = "indigo",
}) => {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

      <div className="flex items-center justify-between gap-3">

        <p className="text-sm font-medium text-slate-500">
          {title}
        </p>

        <div
          className={cn(
            "flex size-11 items-center justify-center rounded-xl",

            colorStyles[color] ??
              colorStyles.indigo
          )}
        >
          <Icon size={22} />
        </div>

      </div>

      <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
        {value}
      </p>

      <p className="mt-2 text-xs text-slate-500">
        {description}
      </p>

    </article>
  );
};

export default StatCard;