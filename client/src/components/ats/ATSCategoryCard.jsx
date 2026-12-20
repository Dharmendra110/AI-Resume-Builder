import { memo, useState } from "react";

import { CheckCircle2, AlertCircle, ChevronDown } from "lucide-react";

import { getScorePresentation } from "../../utils/atsUtils.js";

const ATSCategoryCard = ({ category }) => {
  const [expanded, setExpanded] = useState(false);

  const available = category.score !== null;

  const { color } = getScorePresentation(category.score);

  const hasDetails = Boolean(category.checks?.length) || Boolean(category.note);

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-sm font-semibold text-slate-700">
          {category.label}
        </h3>

        <span className="text-xs text-slate-400">
          Weight: {category.weight}%
        </span>
      </div>

      <p className="mt-4 text-3xl font-bold text-slate-900">
        {available ? `${category.score}%` : "N/A"}
      </p>

      {available ? (
        <div
          role="progressbar"
          aria-label={category.label}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={category.score}
          className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100"
        >
          <div
            className="h-full rounded-full transition-all"
            style={{
              width: `${category.score}%`,
              backgroundColor: color,
            }}
          />
        </div>
      ) : (
        <p className="mt-3 text-xs text-slate-500">
          Insufficient job requirements for this category.
        </p>
      )}

      {hasDetails && (
        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded((value) => !value)}
          className="mt-4 flex w-full items-center justify-between text-xs font-medium text-indigo-600"
        >
          View Details
          <ChevronDown size={16} className={expanded ? "rotate-180" : ""} />
        </button>
      )}

      {expanded && (
        <div className="mt-3 space-y-3 border-t border-slate-100 pt-3">
          {(category.checks ?? []).map((check) => (
            <div
              key={check.id}
              className="flex items-start gap-2 text-xs text-slate-600"
            >
              {check.passed ? (
                <CheckCircle2 size={15} className="shrink-0 text-emerald-600" />
              ) : (
                <AlertCircle size={15} className="shrink-0 text-amber-600" />
              )}

              {check.label}
            </div>
          ))}

          {category.note && (
            <p className="text-xs text-slate-500">{category.note}</p>
          )}
        </div>
      )}
    </article>
  );
};

export default memo(ATSCategoryCard);
