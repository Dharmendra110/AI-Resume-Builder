import { randomUUID } from "node:crypto";
import { canonicalizeSkill, matchesSkill } from "../ats/keywordUtils.js";

import { AI_LIMITS } from "../../constants/aiTasks.js";

const DESCRIPTION_SECTIONS = [
  "education",
  "experience",
  "projects",
  "achievements",
];

export function createTextSuggestion({
  section,
  itemId = "",
  field,
  originalText,
  suggestedText,
  reason = "",
  evidence = "",
}) {
  return {
    id: randomUUID(),

    section,

    itemId,

    field,

    originalText: originalText ?? "",

    suggestedText,

    reason,

    evidence,
  };
}

export function getOriginalText(resume, section, itemId, field) {
  if (section === "summary" && field === "summary" && !itemId) {
    return resume.summary ?? "";
  }

  if (!DESCRIPTION_SECTIONS.includes(section) || field !== "description") {
    return null;
  }

  const item = resume[section]?.find((value) => value.id === itemId);

  if (!item) {
    return null;
  }

  return item.description ?? "";
}

export function validateTailoringSuggestions(suggestions, resume) {
  const valid = [];

  const seen = new Set();

  for (const suggestion of suggestions) {
    const hiddenSections = new Set(resume.hiddenSections ?? []);

    const { section, itemId, field, suggestedText, reason, evidence } =
      suggestion;

    if (hiddenSections.has(section)) {
      continue;
    }

    const originalText = getOriginalText(resume, section, itemId, field);

    if (originalText === null) {
      continue;
    }

    const maxLength =
      section === "summary" ? AI_LIMITS.summary : AI_LIMITS.description;

    if (
      typeof suggestedText !== "string" ||
      !suggestedText.trim() ||
      suggestedText.length > maxLength ||
      suggestedText === originalText
    ) {
      continue;
    }

    const key = `${section}:${itemId}:${field}`;

    if (seen.has(key)) {
      continue;
    }

    seen.add(key);

    valid.push(
      createTextSuggestion({
        section,
        itemId,
        field,
        originalText,
        suggestedText,
        reason,
        evidence,
      }),
    );
  }

  return valid;
}

export function filterSkillSuggestions(suggestions, resume) {
  const existing = new Set(
    [
      ...(resume.skills?.technical ?? []),

      ...(resume.skills?.soft ?? []),

      ...(resume.skills?.tools ?? []),
    ].map(canonicalizeSkill),
  );

  const evidence = getSkillEvidence(resume);

  const seen = new Set();

  const result = [];

  const allowedCategories = ["technical", "soft", "tools"];

  for (const item of suggestions) {
    if (
      typeof item.skill !== "string" ||
      !allowedCategories.includes(item.category)
    ) {
      continue;
    }

    const skill = item.skill.trim();

    const key = canonicalizeSkill(skill);

    if (!key || skill.length > 100 || existing.has(key) || seen.has(key)) {
      continue;
    }

    seen.add(key);

    const source = evidence.find((text) => matchesSkill(text, skill));

    const supported = item.status === "supported" && Boolean(source);

    result.push({
      skill,

      category: item.category,

      status: supported ? "supported" : "learning_recommendation",

      evidence: supported ? source.slice(0, 500) : "",

      reason: supported
        ? item.reason
        : "Relevant to the target role. Verify your practical knowledge before including this skill.",
    });
  }

  return result.slice(0, AI_LIMITS.skillSuggestions);
}

function getSkillEvidence(resume) {
  const evidence = [];

  for (const item of resume.projects ?? []) {
    evidence.push(
      ...(item.technologies ?? []),

      item.description,
    );
  }

  for (const item of resume.experience ?? []) {
    evidence.push(item.description);
  }

  for (const item of resume.education ?? []) {
    evidence.push(item.fieldOfStudy, item.description);
  }

  for (const item of resume.achievements ?? []) {
    evidence.push(item.description);
  }

  return evidence.filter((value) => typeof value === "string" && value.trim());
}
