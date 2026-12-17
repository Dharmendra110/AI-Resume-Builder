import { createHash } from "node:crypto";

import { ATS_ENGINE_VERSION } from "../../constants/ats.js";

import { extractJobRequirements } from "../../utils/ats/keywordUtils.js";

import {
  calculateWeightedScore,
  getScoreLevel,
} from "../../utils/ats/scoreUtils.js";

import { normalizeText } from "../../utils/ats/textUtils.js";

import { analyzeCompleteness } from "./analyzers/completenessAnalyzer.js";

import { analyzeKeywords } from "./analyzers/keywordAnalyzer.js";

import { analyzeSkills } from "./analyzers/skillsAnalyzer.js";

import { analyzeExperience } from "./analyzers/experienceAnalyzer.js";

import { analyzeFormatting } from "./analyzers/formattingAnalyzer.js";

import { analyzeContent } from "./analyzers/contentAnalyzer.js";

import { buildATSRecommendations } from "./atsRecommendations.js";

// Analyze the visible resume rather than
// awarding points for hidden content.

export function getVisibleResume(resume) {
  const hidden = new Set(resume.hiddenSections ?? []);

  const visible = {
    ...resume,
  };

  const arraySections = [
    "education",
    "experience",
    "projects",
    "certifications",
    "achievements",
    "languages",
  ];

  for (const section of arraySections) {
    if (hidden.has(section)) {
      visible[section] = [];
    }
  }

  if (hidden.has("summary")) {
    visible.summary = "";
  }

  if (hidden.has("skills")) {
    visible.skills = {
      technical: [],
      soft: [],
      tools: [],
    };
  }

  return visible;
}

// Same job requirements and engine version
// produce the same comparison identifier.

function createComparisonKey(jobDescription, targetRole, requirements) {
  const input = {
    version: ATS_ENGINE_VERSION,

    targetRole: normalizeText(targetRole),

    jobDescription: normalizeText(jobDescription),

    requiredSkills: [...requirements.requiredSkills].map(normalizeText).sort(),

    preferredSkills: [...requirements.preferredSkills]
      .map(normalizeText)
      .sort(),

    keywords: [...requirements.keywords].map(normalizeText).sort(),
  };

  return createHash("sha256").update(JSON.stringify(input)).digest("hex");
}

export function analyzeResumeATS({
  resume,
  jobDescription = "",
  targetRole = "",
  requirements: overrides = {},
}) {
  const visibleResume = getVisibleResume(resume);

  const requirements = extractJobRequirements(jobDescription, overrides);

  const categories = [
    analyzeCompleteness(visibleResume),

    analyzeKeywords(visibleResume, requirements),

    analyzeSkills(visibleResume, requirements),

    analyzeExperience(visibleResume, requirements),

    analyzeFormatting(visibleResume),

    analyzeContent(visibleResume),
  ];

  const score = calculateWeightedScore(categories);

  const jobSpecific = requirements.keywords.length > 0;

  return {
    engineVersion: ATS_ENGINE_VERSION,

    mode: jobSpecific ? "job_specific" : "general",

    targetRole,

    score,

    level: getScoreLevel(score),

    categories,

    requirements,

    recommendations: buildATSRecommendations(categories),

    comparisonKey: createComparisonKey(
      jobDescription,
      targetRole,
      requirements,
    ),

    disclaimer:
      "This is a custom resume compatibility estimate, not an employer ATS score or hiring prediction.",
  };
}
