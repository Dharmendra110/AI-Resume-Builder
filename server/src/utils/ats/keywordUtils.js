import { ATS_SKILL_ALIASES, ATS_LIMITS } from "../../constants/ats.js";

import { normalizeText, containsPhrase, uniqueStrings } from "./textUtils.js";

const aliasMap = new Map();

for (const [skill, aliases] of Object.entries(ATS_SKILL_ALIASES)) {
  for (const alias of [skill, ...aliases]) {
    aliasMap.set(normalizeText(alias), skill);
  }
}

export function canonicalizeSkill(value) {
  const normalized = normalizeText(value);

  return aliasMap.get(normalized) ?? normalized;
}

export function getSkillAliases(skill) {
  const canonical = canonicalizeSkill(skill);

  const aliases = Object.hasOwn(ATS_SKILL_ALIASES, canonical)
    ? ATS_SKILL_ALIASES[canonical]
    : [];

  return [...new Set([canonical, ...aliases])];
}

export function uniqueSkills(values = []) {
  const skills = new Map();

  for (const value of values) {
    const canonical = canonicalizeSkill(value);

    if (canonical) {
      skills.set(normalizeText(canonical), canonical);
    }
  }

  return [...skills.values()];
}

export function matchesSkill(text, skill) {
  const canonical = canonicalizeSkill(skill);

  let source = normalizeText(text);

  const exclusions = new Map([
    ["JavaScript", /\b(?:node|react|next|express)\.js\b/gu],

    ["React", /\breact[\s-]+native\b/gu],

    ["GitHub", /\bgithub actions\b/gu],

    ["Redux", /\bredux toolkit\b/gu],
  ]);

  const exclusion = exclusions.get(canonical);

  if (exclusion) {
    source = source.replace(exclusion, " ");
  }

  return getSkillAliases(canonical).some((alias) =>
    containsPhrase(source, alias),
  );
}

export function extractKnownSkills(text) {
  return Object.keys(ATS_SKILL_ALIASES).filter((skill) =>
    matchesSkill(text, skill),
  );
}

function classifyRequirementClause(clause, defaultMode) {
  const text = normalizeText(clause);

  if (/\b(not required|not necessary|no experience required)\b/.test(text)) {
    return "unspecified";
  }

  const required = /\b(required|mandatory|must have|essential)\b/.test(text);

  const preferred =
    /\b(preferred|optional|nice to have|desirable|bonus)\b/.test(text);

  if (required && preferred) {
    return "unspecified";
  }

  if (preferred) {
    return "preferred";
  }

  if (required) {
    return "required";
  }

  return defaultMode;
}

export function extractJobRequirements(jobDescription, overrides = {}) {
  const requiredSkills = [];
  const preferredSkills = [];
  const unspecifiedSkills = [];

  let mode = "unspecified";

  const lines = String(jobDescription ?? "").split(/\n+|;\s*/);

  for (const line of lines) {
    const normalized = normalizeText(line);

    if (
      /^(preferred|nice to have|desirable|bonus|optional)\b/.test(normalized)
    ) {
      mode = "preferred";
    } else if (
      /^(required|requirements|mandatory|must have|essential|minimum qualifications)\b/.test(
        normalized,
      )
    ) {
      mode = "required";
    } else if (
      /^(responsibilities|about us|benefits|job duties)\b/.test(normalized)
    ) {
      mode = "unspecified";
    }

    const detected = extractKnownSkills(line);

    const clauseMode = classifyRequirementClause(line, mode);

    if (clauseMode === "required") {
      requiredSkills.push(...detected);
    } else if (clauseMode === "preferred") {
      preferredSkills.push(...detected);
    } else {
      unspecifiedSkills.push(...detected);
    }
  }

  // User-reviewed requirements take priority.
  // An explicit empty array is respected.

  const required = uniqueSkills(overrides.requiredSkills ?? requiredSkills);

  const requiredSet = new Set(required.map(normalizeText));

  const preferred = uniqueSkills(
    overrides.preferredSkills ?? preferredSkills,
  ).filter((skill) => !requiredSet.has(normalizeText(skill)));

  const keywords = uniqueSkills([
    ...required,
    ...preferred,
    ...unspecifiedSkills,
    ...(overrides.keywords ?? []),
  ]).slice(0, ATS_LIMITS.maxKeywords);

  return {
    requiredSkills: required,
    preferredSkills: preferred,

    unspecifiedSkills: uniqueSkills(unspecifiedSkills),

    keywords: uniqueStrings(keywords),

    source:
      overrides.requiredSkills !== undefined ||
      overrides.preferredSkills !== undefined
        ? "user-reviewed"
        : "rule-based",
  };
}

export function matchKeywords(text, keywords = []) {
  const matched = [];
  const missing = [];

  for (const keyword of uniqueSkills(keywords)) {
    if (matchesSkill(text, keyword)) {
      matched.push(keyword);
    } else {
      missing.push(keyword);
    }
  }

  return {
    matched,
    missing,
    total: matched.length + missing.length,
  };
}

export function detectKeywordRepetition(text, keywords) {
  const normalized = normalizeText(text);

  const results = [];

  for (const keyword of uniqueSkills(keywords)) {
    const aliases = getSkillAliases(keyword);

    const words = [...new Set(aliases.map(normalizeText))];

    // Count non-overlapping aliases using
    // the longest alias first.

    const pattern = words
      .sort((a, b) => b.length - a.length)
      .map((value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
      .join("|");

    if (!pattern) continue;

    const regex = new RegExp(
      `(?:^|[^\\p{L}\\p{N}_+#])(?:${pattern})(?=$|[^\\p{L}\\p{N}_+#])`,

      "gu",
    );

    const occurrences = [...normalized.matchAll(regex)].length;

    if (occurrences >= 8) {
      results.push({
        keyword,
        occurrences,

        message: "Review repeated mentions for unnecessary repetition.",
      });
    }
  }

  return results;
}
