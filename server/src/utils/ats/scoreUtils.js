import {
  ATS_WEIGHTS,
  ATS_CATEGORY_LABELS,
} from "../../constants/ats.js";

export function clampScore(value) {
  if (!Number.isFinite(value)) {
    return 0;
  }

  return Math.max(
    0,
    Math.min(100, value)
  );
}

export function percentage(
  matched,
  total
) {
  if (!total) return null;

  return clampScore(
    matched / total * 100
  );
}

export function scoreChecks(checks = []) {
  if (!checks.length) {
    return null;
  }

  const passed = checks.filter(
    item => item.passed
  ).length;

  return percentage(
    passed,
    checks.length
  );
}

export function createCategory(
  id,
  score,
  details = {}
) {
  return {
    id,

    label:
      ATS_CATEGORY_LABELS[id],

    score:
      score === null
        ? null
        : Math.round(
            clampScore(score)
          ),

    weight:
      ATS_WEIGHTS[id],

    applicable:
      score !== null,

    ...details,
  };
}

export function calculateWeightedScore(
  categories
) {
  let total = 0;
  let activeWeight = 0;

  for (const category of categories) {
    if (
      category.score === null ||
      !category.applicable
    ) {
      continue;
    }

    total +=
      category.score *
      category.weight;

    activeWeight += category.weight;
  }

  return activeWeight
    ? Math.round(total / activeWeight)
    : null;
}

export function getScoreLevel(score) {
  if (score === null) {
    return "not_available";
  }

  if (score >= 90) return "excellent";

  if (score >= 75) return "good";

  if (score >= 60) return "fair";

  return "needs_improvement";
}