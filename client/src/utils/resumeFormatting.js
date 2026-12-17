import {
  normalizeUrl,
  normalizeStringArray,
  getBulletPoints,
} from "./resumeUtils.js";

export function cleanText(value) {
  if (
    typeof value !== "string" &&
    typeof value !== "number"
  ) {
    return "";
  }

  return String(value).trim();
}

// Join only non-empty values

export function joinText(
  values = [],
  separator = " · "
) {
  return values
    .map(cleanText)
    .filter(Boolean)
    .join(separator);
}

// Format YYYY-MM as Jan 2026

export function formatResumeMonth(value) {
  const text = cleanText(value);

  const match =
    /^(\d{4})-(0[1-9]|1[0-2])$/.exec(text);

  if (!match) return "";

  const months = [
    "Jan", "Feb", "Mar", "Apr",
    "May", "Jun", "Jul", "Aug",
    "Sep", "Oct", "Nov", "Dec",
  ];

  const year = match[1];
  const month = Number(match[2]) - 1;

  return `${months[month]} ${year}`;
}

// Format employment or academic dates

export function formatResumeDateRange(
  startDate,
  endDate,
  isCurrent = false
) {
  const start =
    formatResumeMonth(startDate);

  const end = isCurrent
    ? "Present"
    : formatResumeMonth(endDate);

  return joinText(
    [start, end],
    " – "
  );
}

// Format education grades

export function formatResumeGrade(
  grade,
  gradeType
) {
  const value = cleanText(grade);

  if (!value) return "";

  const type =
    cleanText(gradeType).toLowerCase();

  switch (type) {
    case "%":
    case "percentage":
      return `${value.replace(/%$/, "")}%`;

    case "cgpa":
      return `CGPA: ${value.replace(/\/10$/, "")}/10`;

    case "gpa":
      return `GPA: ${value.replace(/\/4$/, "")}/4`;

    case "letter":
      return `Grade: ${value}`;

    default:
      return value;
  }
}

// Human-readable option labels

export function formatOptionLabel(value) {
  return cleanText(value)
    .replace(/[-_]+/g, " ")
    .replace(
      /\b\w/g,
      (character) =>
        character.toUpperCase()
    );
}

// String or array -> displayable list

export function formatResumeList(value) {
  return normalizeStringArray(value)
    .filter(Boolean);
}

// Description -> bullet points

export function formatResumeBullets(value) {
  return getBulletPoints(value);
}

// Validate URLs only for rendering

export function getSafeResumeUrl(
  value,
  allowedDomain
) {
  const safeUrl = normalizeUrl(value);

  if (!safeUrl) return "";

  try {
    const url = new URL(safeUrl);

    if (
      !["http:", "https:"].includes(url.protocol) ||
      url.username ||
      url.password ||
      !url.hostname.includes(".")
    ) {
      return "";
    }

    if (allowedDomain) {
      const domain =
        allowedDomain.toLowerCase();

      const hostname =
        url.hostname.toLowerCase();

      if (
        hostname !== domain &&
        !hostname.endsWith(`.${domain}`)
      ) {
        return "";
      }
    }

    return url.href;
  } catch {
    return "";
  }
}