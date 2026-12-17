export function getScorePresentation(score) {
  if (!Number.isFinite(score)) {
    return {
      label: "Not available",
      color: "#64748b",
    };
  }

  if (score >= 90) {
    return {
      label: "Excellent compatibility",
      color: "#15803d",
    };
  }

  if (score >= 75) {
    return {
      label: "Good compatibility",
      color: "#16a34a",
    };
  }

  if (score >= 60) {
    return {
      label: "Fair compatibility",
      color: "#d97706",
    };
  }

  return {
    label: "Needs improvement",
    color: "#dc2626",
  };
}

export function parseSkillInput(value) {
  const seen = new Set();

  return String(value ?? "")
    .split(/,|\n/)
    .map(item => item.trim())
    .filter(item => {
      const key =
        item.toLowerCase();

      if (
        !key ||
        seen.has(key)
      ) {
        return false;
      }

      seen.add(key);

      return true;
    })
    .slice(0, 100);
}

export function canCompareAnalyses(
  previous,
  current
) {
  return Boolean(
    previous &&
    current &&

    previous.id !== current.id &&

    previous.resumeClientId ===
      current.resumeClientId &&

    previous.engineVersion ===
      current.engineVersion &&

    previous.comparisonKey ===
      current.comparisonKey &&

    new Date(previous.createdAt)
      .getTime() <=
    new Date(current.createdAt)
      .getTime()
  );
}

export function formatScoreDifference(value) {
  if (!Number.isFinite(value)) {
    return "N/A";
  }

  return value > 0
    ? `+${value}`
    : String(value);
}