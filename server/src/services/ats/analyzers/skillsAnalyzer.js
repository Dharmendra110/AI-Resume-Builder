import {
  getResumeSkillEvidenceText,
} from "../../../utils/ats/textUtils.js";

import {
  matchKeywords,
} from "../../../utils/ats/keywordUtils.js";

import {
  createCategory,
  percentage,
} from "../../../utils/ats/scoreUtils.js";

export function analyzeSkills(
  resume,
  requirements
) {
  const evidenceText =
    getResumeSkillEvidenceText(resume);

  const required = matchKeywords(
    evidenceText,
    requirements.requiredSkills
  );

  const preferred = matchKeywords(
    evidenceText,
    requirements.preferredSkills
  );

  const requiredScore = percentage(
    required.matched.length,
    required.total
  );

  const preferredScore = percentage(
    preferred.matched.length,
    preferred.total
  );

  let score = null;

  if (
    requiredScore !== null &&
    preferredScore !== null
  ) {
    score =
      requiredScore * 0.8 +
      preferredScore * 0.2;

  } else {
    score =
      requiredScore ?? preferredScore;
  }

  return createCategory(
    "skills",
    score,
    {
      required,

      preferred,

      requiredScore:
        requiredScore === null
          ? null
          : Math.round(requiredScore),

      preferredScore:
        preferredScore === null
          ? null
          : Math.round(preferredScore),
    }
  );
}