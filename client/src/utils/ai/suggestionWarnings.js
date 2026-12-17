function extractNumbers(text) {
  return String(text ?? "").match(/\d+(?:[.,]\d+)*/g) ?? [];
}

export function getSuggestionWarnings(suggestion) {
  const warnings = [];

  const originalNumbers = new Set(extractNumbers(suggestion.originalText));

  const introducedNumbers = [
    ...new Set(
      extractNumbers(suggestion.suggestedText).filter(
        (value) => !originalNumbers.has(value),
      ),
    ),
  ];

  if (introducedNumbers.length) {
    warnings.push({
      code: "NEW_NUMERIC_CLAIMS",

      message: `Review newly introduced numbers: ${introducedNumbers.join(", ")}. Confirm they are factually correct.`,
    });
  }

  return warnings;
}
