import { isSuggestionApplicable } from "./suggestionUtils.js";

export function applyApprovedSuggestions(resume, suggestions, approvedIds) {
  const approved = new Set(approvedIds);

  const applied = [];

  const skipped = [];

  const processedIds = new Set();

  const processedTargets = new Set();

  let nextResume = resume;

  for (const suggestion of suggestions) {
    if (!approved.has(suggestion.id) || processedIds.has(suggestion.id)) {
      continue;
    }

    processedIds.add(suggestion.id);

    const targetKey = JSON.stringify([
      suggestion.section,

      suggestion.itemId ?? "",

      suggestion.field,
    ]);

    if (
      processedTargets.has(targetKey) ||
      !isSuggestionApplicable(nextResume, suggestion)
    ) {
      skipped.push(suggestion.id);

      continue;
    }

    const suggestedText = suggestion.suggestedText.trim();

    if (suggestion.section === "summary") {
      nextResume = {
        ...nextResume,

        summary: suggestedText,
      };
    } else {
      const section = suggestion.section;

      nextResume = {
        ...nextResume,

        [section]: nextResume[section].map((item) =>
          item.id === suggestion.itemId
            ? {
                ...item,

                description: suggestedText,
              }
            : item,
        ),
      };
    }

    processedTargets.add(targetKey);

    applied.push(suggestion.id);
  }

  return {
    resume: nextResume,

    applied,

    skipped,
  };
}
