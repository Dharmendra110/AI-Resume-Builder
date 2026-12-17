import { matchKeywords } from "../../../utils/ats/keywordUtils.js";

import { createCategory, percentage } from "../../../utils/ats/scoreUtils.js";

export function analyzeExperience(resume, requirements) {
  const experienceText = (resume.experience ?? [])
    .map((item) => [item.jobTitle, item.description].filter(Boolean).join(" "))
    .join("\n");

  const projectText = (resume.projects ?? [])
    .map((item) =>
      [item.title, ...(item.technologies ?? []), item.description]
        .filter(Boolean)
        .join(" "),
    )
    .join("\n");

  const evidenceText = [experienceText, projectText].join("\n");

  const targetSkills = requirements.requiredSkills.length
    ? requirements.requiredSkills
    : requirements.keywords;

  const result = matchKeywords(evidenceText, targetSkills);

  const workEvidence = matchKeywords(experienceText, targetSkills);

  const projectEvidence = matchKeywords(projectText, targetSkills);

  return createCategory(
    "experience",

    percentage(result.matched.length, result.total),

    {
      ...result,

      workEvidence: workEvidence.matched,

      projectEvidence: projectEvidence.matched,
    },
  );
}
