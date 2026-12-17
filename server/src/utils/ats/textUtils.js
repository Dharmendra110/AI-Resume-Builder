export function normalizeText(value) {
  return String(value ?? "")
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[‐‑‒–—]/g, "-")
    .replace(/[‘’]/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

export function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function containsPhrase(text, phrase) {
  const source = normalizeText(text);
  const target = normalizeText(phrase);

  if (!target) return false;

  const pattern = escapeRegex(target);

  // Match complete words/phrases.
  // Preserve special skills such as C++ and C#.

  const regex = new RegExp(
    `(?:^|[^\\p{L}\\p{N}_+#])${pattern}(?=$|[^\\p{L}\\p{N}_+#])`,
    "u",
  );

  return regex.test(source);
}

export function uniqueStrings(values = []) {
  const seen = new Set();

  return values.filter((value) => {
    if (typeof value !== "string") {
      return false;
    }

    const key = normalizeText(value);

    if (!key || seen.has(key)) {
      return false;
    }

    seen.add(key);

    return true;
  });
}

export function getBulletPoints(value) {
  return String(value ?? "")
    .split(/\n+/)
    .map((line) => line.replace(/^\s*(?:[•●▪*-]\s*|\d+[.)]\s+)/, "").trim())
    .filter(Boolean);
}

export function countWords(value) {
  const text = normalizeText(value);

  return text ? text.split(/\s+/).length : 0;
}

export function getResumeText(resume) {
  const parts = [resume.personalInfo?.jobTitle, resume.summary];

  for (const item of resume.education ?? []) {
    parts.push(item.degree, item.fieldOfStudy, item.description);
  }

  for (const item of resume.experience ?? []) {
    parts.push(item.jobTitle, item.employmentType, item.description);
  }

  for (const item of resume.projects ?? []) {
    parts.push(item.title, ...(item.technologies ?? []), item.description);
  }

  for (const values of Object.values(resume.skills ?? {})) {
    if (Array.isArray(values)) {
      parts.push(...values);
    }
  }

  for (const item of resume.certifications ?? []) {
    parts.push(item.name);
  }

  for (const item of resume.achievements ?? []) {
    parts.push(item.title, item.description);
  }

  return parts.filter(Boolean).join("\n");
}

export function getResumeSkillEvidenceText(resume) {
  const parts = [];

  for (const values of Object.values(resume.skills ?? {})) {
    if (Array.isArray(values)) {
      parts.push(...values);
    }
  }

  for (const item of resume.experience ?? []) {
    parts.push(item.description);
  }

  for (const item of resume.projects ?? []) {
    parts.push(
      ...(item.technologies ?? []),

      item.description,
    );
  }

  for (const item of resume.education ?? []) {
    parts.push(
      item.fieldOfStudy,

      item.description,
    );
  }

  for (const item of resume.achievements ?? []) {
    parts.push(item.description);
  }

  for (const item of resume.certifications ?? []) {
    parts.push(item.name);
  }

  return parts
    .filter((value) => typeof value === "string" && value.trim())
    .join("\n");
}
