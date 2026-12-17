import { FORM_LIMITS } from "../../constants/formOptions.js";

export const EDITABLE_DESCRIPTION_SECTIONS = [
  "education",
  "experience",
  "projects",
  "achievements",
];

export function readSuggestionTarget(resume, suggestion) {
  const { section, itemId, field } = suggestion;

  if (section === "summary" && field === "summary" && !itemId) {
    return resume.summary ?? "";
  }

  if (
    !EDITABLE_DESCRIPTION_SECTIONS.includes(section) ||
    field !== "description"
  ) {
    return null;
  }

  const item = resume[section]?.find((value) => value.id === itemId);

  if (!item) {
    return null;
  }

  return item.description ?? "";
}

export function isSuggestionApplicable(resume, suggestion) {
  if (!resume || !suggestion || typeof suggestion.id !== "string") {
    return false;
  }

  const current = readSuggestionTarget(resume, suggestion);

  const maxLength =
    suggestion.section === "summary"
      ? FORM_LIMITS.summaryLength
      : FORM_LIMITS.descriptionLength;

  return (
    current !== null &&
    current === suggestion.originalText &&
    typeof suggestion.suggestedText === "string" &&
    Boolean(suggestion.suggestedText.trim()) &&
    suggestion.suggestedText.length <= maxLength &&
    suggestion.suggestedText.trim() !== current.trim()
  );
}

export function getSuggestionTitle(resume, suggestion) {
  if (suggestion.section === "summary") {
    return "Professional Summary";
  }

  const item = resume[suggestion.section]?.find(
    (value) => value.id === suggestion.itemId,
  );

  return (
    item?.title || item?.jobTitle || item?.institution || suggestion.section
  );
}
