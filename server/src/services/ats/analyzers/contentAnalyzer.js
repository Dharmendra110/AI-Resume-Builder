import { ACTION_VERBS } from "../../../constants/ats.js";

import {
  normalizeText,
  getBulletPoints,
  countWords,
} from "../../../utils/ats/textUtils.js";

import { createCategory, scoreChecks } from "../../../utils/ats/scoreUtils.js";

export function analyzeContent(resume) {
  const records = [...(resume.experience ?? []), ...(resume.projects ?? [])];

  const descriptions = records
    .map((item) => item.description)
    .filter((value) => typeof value === "string" && value.trim());

  const bullets = descriptions.flatMap(getBulletPoints);

  const actionBullets = bullets.filter((bullet) => {
    const firstWord = normalizeText(bullet)
      .split(" ")[0]
      .replace(/[^a-z]/g, "");

    return ACTION_VERBS.includes(firstWord);
  });

  const suitableLengthBullets = bullets.filter((bullet) => {
    const words = countWords(bullet);

    return words >= 6 && words <= 45;
  });

  const uniqueBullets = new Set(bullets.map(normalizeText));

  const summaryLength = (resume.summary ?? "").trim().length;

  const checks = [
    {
      id: "summary_length",
      label: "Concise professional summary",
      passed: summaryLength >= 40 && summaryLength <= 600,
    },

    {
      id: "descriptions",
      label: "Project or experience descriptions",
      passed: bullets.length > 0,
    },
  ];

  if (bullets.length) {
    checks.push(
      {
        id: "action_verbs",
        label: "Action-oriented bullet points",
        passed: actionBullets.length / bullets.length >= 0.6,
      },

      {
        id: "bullet_length",
        label: "Concise descriptive statements",
        passed: suitableLengthBullets.length / bullets.length >= 0.7,
      },

      {
        id: "duplicate_bullets",
        label: "Limited duplicate content",
        passed: uniqueBullets.size / bullets.length >= 0.8,
      },
    );
  }

  return createCategory(
    "content",

    scoreChecks(checks),

    {
      checks,

      statistics: {
        totalBullets: bullets.length,

        actionBullets: actionBullets.length,

        suitableLengthBullets: suitableLengthBullets.length,

        duplicateBullets: bullets.length - uniqueBullets.size,
      },
    },
  );
}
