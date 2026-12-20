import { memo, useCallback, useMemo, useState } from "react";

import Button from "../common/Button.jsx";

import AISuggestionCard from "./AISuggestionCard.jsx";

import { isSuggestionApplicable } from "../../utils/ai/suggestionUtils.js";

const AISuggestionReview = ({ resume, suggestions = [], onApply }) => {
  const [approved, setApproved] = useState([]);

  const applicable = useMemo(() => suggestions.filter((suggestion) =>
    isSuggestionApplicable(resume, suggestion),
  ), [resume, suggestions]);

  const selectedIds = approved.filter((id) =>
    applicable.some((item) => item.id === id),
  );

  const toggle = useCallback((id, checked) => {
    setApproved((previous) =>
      checked
        ? [...new Set([...previous, id])]
        : previous.filter((value) => value !== id),
    );
  }, []);

  if (!suggestions.length) {
    return (
      <p className="rounded-xl bg-slate-50 p-6 text-center text-sm text-slate-500">
        No useful text improvements were identified for this task.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-semibold">Review Suggestions</h2>

          <p className="text-xs text-slate-500">
            {selectedIds.length} of {suggestions.length} selected
          </p>
        </div>

        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={() => setApproved([])}>
            Clear Selection
          </Button>
        </div>
      </div>

      <p className="text-sm leading-relaxed text-slate-600">
        Review each suggestion for accuracy. Approve only the changes that
        truthfully describe your experience.
      </p>

      {suggestions.map((suggestion) => (
        <AISuggestionCard
          key={suggestion.id}
          resume={resume}
          suggestion={suggestion}
          selected={selectedIds.includes(suggestion.id)}
          onSelect={toggle}
        />
      ))}

      <div className="sticky bottom-0 flex justify-end border-t border-slate-200 bg-white py-4">
        <Button
          disabled={!selectedIds.length}
          onClick={() => onApply(selectedIds)}
        >
          Apply {selectedIds.length} Approved Changes
        </Button>
      </div>
    </div>
  );
};

export default memo(AISuggestionReview);
