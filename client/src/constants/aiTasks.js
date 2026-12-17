export const AI_TASKS = [
  {
    id: "generate_summary",

    title: "Generate Summary",

    description:
      "Create a professional, role-focused introduction.",

    icon: "FileText",
  },

  {
    id: "generate_bullets",

    title: "Generate Bullet Points",

    description:
      "Improve experience and project descriptions.",

    icon: "ListChecks",
  },

  {
    id: "suggest_skills",

    title: "Suggest Skills",

    description:
      "Discover role-relevant skills and learning opportunities.",

    icon: "Brain",
  },

  {
    id: "analyze_job",

    title: "Analyze Job Description",

    description:
      "Extract requirements and important keywords.",

    icon: "BriefcaseBusiness",
  },

  {
    id: "tailor_resume",

    title: "Tailor Resume",

    description:
      "Review resume improvements for a specific job.",

    icon: "Target",
  },
];

export const AI_TONES = [
  {
    value: "professional",
    label: "Professional",
  },

  {
    value: "concise",
    label: "Concise",
  },

  {
    value: "technical",
    label: "Technical",
  },

  {
    value: "achievement-focused",
    label: "Achievement Focused",
  },
];

export const JOB_REQUIRED_TASKS = [
  "analyze_job",
  "tailor_resume",
];