function removeControlCharacters(value) {
  return Array.from(value)
    .filter((character) => {
      const code = character.codePointAt(0);

      const isControlCharacter =
        code <= 8 ||
        code === 11 ||
        code === 12 ||
        (code >= 14 && code <= 31) ||
        code === 127;

      return !isControlCharacter;
    })
    .join("");
}

export function sanitizeText(value, maxLength = 6000) {
  if (typeof value !== "string") {
    return "";
  }

  return removeControlCharacters(value.replace(/\r\n?/g, "\n"))
    .trim()
    .slice(0, maxLength);
}

export function minimizePersonalData(value, maxLength = 6000) {
  return (
    sanitizeText(value, maxLength)
      // Email addresses
      .replace(
        /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi,
        "[EMAIL_REDACTED]",
      )

      // Web URLs
      .replace(/https?:\/\/[^\s]+/gi, "[URL_REDACTED]")

      // Common international phone formats
      .replace(/\+\d[\d\s()-]{7,18}\d/g, "[PHONE_REDACTED]")
  );
}

export function sanitizeStringArray(values, maxItems = 100) {
  if (!Array.isArray(values)) {
    return [];
  }

  return [
    ...new Set(values.map((value) => sanitizeText(value, 100)).filter(Boolean)),
  ].slice(0, maxItems);
}
