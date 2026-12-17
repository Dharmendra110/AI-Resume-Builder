// Check plain object
export const isObject = (value) => {
  return (
    value !== null &&
    typeof value === "object" &&
    !Array.isArray(value)
  );
};

// Convert value to text
export const toText = (value) => {
  if (typeof value === "string") {
    return value;
  }

  if (
    typeof value === "number" &&
    Number.isFinite(value)
  ) {
    return String(value);
  }

  return "";
};

// Convert value to array
export const toArray = (value) => {
  return Array.isArray(value) ? value : [];
};

// Normalize a list of strings
export const normalizeStringArray = (value) => {
  const items = Array.isArray(value)
    ? value
    : typeof value === "string"
      ? value.split(",")
      : [];

  const cleanedItems = items
    .map((item) => {
      if (typeof item === "string") {
        return item.trim();
      }

      return toText(
        item?.label ||
        item?.name ||
        item?.value
      ).trim();
    })
    .filter(Boolean);

  const seen = new Set();

  return cleanedItems.filter((item) => {
    const key = item.toLowerCase();

    if (seen.has(key)) {
      return false;
    }

    seen.add(key);
    return true;
  });
};

// Convert description into bullet points
export const getBulletPoints = (description) => {
  const items = Array.isArray(description)
    ? description
    : toText(description).split("\n");

  return items
    .map((item) =>
      toText(item)
        .replace(/^\s*(?:[•●▪*-]\s*|\d+[.)]\s+)/, "")
        .trim()
    )
    .filter(Boolean);
};

// Convert bullet points into text
export const normalizeDescription = (value) => {
  return getBulletPoints(value).join("\n");
};

// Normalize URL
export const normalizeUrl = (value) => {
  const text = toText(value).trim();

  if (!text) return "";

  // Reject unsupported URL protocols
  if (
    /^[a-z][a-z\d+.-]*:/i.test(text) &&
    !/^https?:\/\//i.test(text)
  ) {
    return "";
  }

  const url = /^https?:\/\//i.test(text)
    ? text
    : `https://${text}`;

  try {
    const parsedUrl = new URL(url);

    if (
      !["http:", "https:"].includes(
        parsedUrl.protocol
      )
    ) {
      return "";
    }

    if (parsedUrl.username || parsedUrl.password) {
      return "";
    }

    return parsedUrl.href;
  } catch {
    return "";
  }
};

// Normalize date into YYYY-MM
export const normalizeMonth = (value) => {
  if (!value) return "";

  if (typeof value === "string") {
    const match = value.match(
      /^(\d{4})-(0[1-9]|1[0-2])$/
    );

    if (match) {
      return value;
    }
  }

  if (
    typeof value !== "string" &&
    !(value instanceof Date)
  ) {
    return "";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const year = date.getFullYear();

  const month = String(
    date.getMonth() + 1
  ).padStart(2, "0");

  return `${year}-${month}`;
};

// Keep number within allowed range
export const clampNumber = (
  value,
  min,
  max,
  fallback
) => {
  if (
    value === "" ||
    value === null ||
    value === undefined ||
    typeof value === "boolean"
  ) {
    return fallback;
  }

  const number = Number(value);

  if (!Number.isFinite(number)) {
    return fallback;
  }

  return Math.min(
    Math.max(number, min),
    max
  );
};

// Check whether an item contains actual content
export const hasItemContent = (item) => {
  if (!isObject(item)) return false;

  return Object.entries(item).some(
    ([key, value]) => {
      if (
        ["id", "isCurrent", "gradeType"].includes(key)
      ) {
        return false;
      }

      if (Array.isArray(value)) {
        return value.some(
          (entry) => toText(entry).trim() !== ""
        );
      }

      return toText(value).trim() !== "";
    }
  );
};

// Check whether resume contains actual content
export const hasResumeContent = (resume) => {
  if (!isObject(resume)) return false;

  const personalInfo = resume.personalInfo || {};

  const hasPersonalInfo =
    hasItemContent(personalInfo);

  const hasSummary = Boolean(
    toText(resume.summary).trim() ||
    toText(personalInfo.summary).trim()
  );

  const sections = [
    "education",
    "experience",
    "projects",
    "certifications",
    "languages",
    "achievements",
  ];

  const hasSections = sections.some((section) =>
    toArray(resume[section]).some(hasItemContent)
  );

  const hasSkills = Object.values(
    resume.skills || {}
  ).some(
    (items) =>
      normalizeStringArray(items).length > 0
  );

  return (
    hasPersonalInfo ||
    hasSummary ||
    hasSections ||
    hasSkills
  );
};

// Remove item using ID
export const removeItemById = (items, id) => {
  return toArray(items).filter(
    (item) => item.id !== id
  );
};

// Update item using ID
export const updateItemById = (
  items,
  id,
  updates
) => {
  return toArray(items).map((item) =>
    item.id === id
      ? {
          ...item,
          ...updates,
          id: item.id,
        }
      : item
  );
};

// Move array item
export const moveArrayItem = (
  items,
  fromIndex,
  toIndex
) => {
  const result = [...toArray(items)];

  if (
    !Number.isInteger(fromIndex) ||
    !Number.isInteger(toIndex) ||
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= result.length ||
    toIndex >= result.length
  ) {
    return result;
  }

  const [item] = result.splice(fromIndex, 1);

  result.splice(toIndex, 0, item);

  return result;
};