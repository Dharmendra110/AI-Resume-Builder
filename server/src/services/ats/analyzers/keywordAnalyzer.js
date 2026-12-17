import { getResumeText } from "../../../utils/ats/textUtils.js";

import { matchKeywords } from "../../../utils/ats/keywordUtils.js";

import { createCategory, percentage } from "../../../utils/ats/scoreUtils.js";

export function analyzeKeywords(resume, requirements) {
  const resumeText = getResumeText(resume);

  const result = matchKeywords(resumeText, requirements.keywords);

  return createCategory(
    "keywords",

    percentage(result.matched.length, result.total),

    result,
  );
}
