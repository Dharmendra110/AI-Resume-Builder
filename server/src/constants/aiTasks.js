export const AI_TASK = Object.freeze({
  IMPROVE_TEXT: "improve_text",

  GENERATE_SUMMARY: "generate_summary",

  GENERATE_BULLETS: "generate_bullets",

  SUGGEST_SKILLS: "suggest_skills",

  ANALYZE_JOB: "analyze_job",

  TAILOR_RESUME: "tailor_resume",
});

export const AI_TASK_VALUES =
  Object.values(AI_TASK);

export const AI_TEXT_SECTIONS = [
  "summary",
  "education",
  "experience",
  "projects",
  "achievements",
];

export const AI_BULLET_SECTIONS = [
  "experience",
  "projects",
];

export const AI_SKILL_CATEGORIES = [
  "technical",
  "soft",
  "tools",
];

export const AI_TONES = [
  "professional",
  "concise",
  "technical",
  "achievement-focused",
];

export const AI_LIMITS = Object.freeze({
  summary: 600,

  description: 6000,

  targetRole: 150,

  jobDescription: 15000,

  additionalContext: 2000,

  bulletPoints: 6,

  bulletLength: 300,

  skillSuggestions: 15,

  tailoringSuggestions: 15,
});