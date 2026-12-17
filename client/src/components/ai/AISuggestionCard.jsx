import {
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";

import {
  getSuggestionTitle,
  isSuggestionApplicable,
} from "../../utils/ai/suggestionUtils.js";

import {
  getSuggestionWarnings,
} from "../../utils/ai/suggestionWarnings.js";

const AISuggestionCard = ({
  resume,
  suggestion,
  selected,
  onSelect,
}) => {
  const applicable =
    isSuggestionApplicable(
      resume,
      suggestion
    );

  const warnings =
    getSuggestionWarnings(suggestion);

  return (
    <article className="@container min-w-0 space-y-4 rounded-xl border border-slate-200 bg-white p-4">

      <header className="flex flex-wrap items-start justify-between gap-3">

        <div className="min-w-0">

          <h3 className="break-words font-semibold text-slate-900">
            {getSuggestionTitle(
              resume,
              suggestion
            )}
          </h3>

          <p className="mt-1 text-xs capitalize text-slate-500">
            {suggestion.section}
          </p>

        </div>

        <label className="flex min-h-9 items-center gap-2 text-sm">

          <input
            type="checkbox"
            checked={selected && applicable}
            disabled={!applicable}
            onChange={event =>
              onSelect(
                suggestion.id,
                event.target.checked
              )
            }
            className="size-4 accent-indigo-600"
          />

          Approve

        </label>

      </header>

      <div className="grid min-w-0 gap-3 @min-[600px]:grid-cols-2">

        <section className="min-w-0 rounded-xl bg-slate-50 p-4">

          <h4 className="mb-3 text-xs font-semibold uppercase text-slate-500">
            Original
          </h4>

          <p className="whitespace-pre-wrap [overflow-wrap:anywhere] text-sm leading-relaxed text-slate-700">
            {suggestion.originalText ||
              "No existing text"}
          </p>

        </section>

        <section className="min-w-0 rounded-xl border border-indigo-100 bg-indigo-50/40 p-4">

          <h4 className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase text-indigo-700">

            <CheckCircle2 size={15} />

            Suggested

          </h4>

          <p className="whitespace-pre-wrap [overflow-wrap:anywhere] text-sm leading-relaxed text-slate-800">
            {suggestion.suggestedText}
          </p>

        </section>

      </div>

      {suggestion.reason && (
        <p className="text-xs leading-relaxed text-slate-600">

          <strong>Why this change: </strong>

          {suggestion.reason}

        </p>
      )}

      {suggestion.evidence && (
        <p className="text-xs leading-relaxed text-slate-500">

          <strong>AI-stated evidence: </strong>

          {suggestion.evidence}

        </p>
      )}

      {warnings.map(warning => (
        <div
          key={warning.code}
          className="flex items-start gap-2 rounded-lg bg-amber-50 p-3 text-xs leading-relaxed text-amber-800"
        >

          <AlertTriangle
            size={16}
            className="shrink-0"
          />

          {warning.message}

        </div>
      ))}

      {!applicable && (
        <p
          role="alert"
          className="rounded-lg bg-slate-100 p-3 text-xs text-slate-600"
        >
          This suggestion is outdated or cannot be safely applied.
          Generate a new suggestion.
        </p>
      )}

    </article>
  );
};

export default AISuggestionCard;