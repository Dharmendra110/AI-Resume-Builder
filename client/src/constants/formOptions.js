export const FORM_LIMITS = Object.freeze({
  // Practical UI entry limits

  education: 10,
  experience: 15,
  projects: 15,
  certifications: 20,
  achievements: 20,
  languages: 10,

  skillsPerCategory: 30,
  technologiesPerProject: 20,

  // Text limits aligned with backend

  skillLength: 100,

  summaryLength: 600,

  descriptionLength: 6000,

  nameLength: 100,

  resumeTitleLength: 100,

  urlLength: 2048,

  emailLength: 254,

  phoneLength: 30,

  shortTextLength: 150,
});
export const EMPLOYMENT_OPTIONS = [
  { label: "Full-time", value: "full-time" },
  { label: "Part-time", value: "part-time" },
  { label: "Internship", value: "internship" },
  { label: "Freelance", value: "freelance" },
  { label: "Contract", value: "contract" },
  { label: "Apprenticeship", value: "apprenticeship" },
  { label: "Self-employed", value: "self-employed" },
];

export const GRADE_OPTIONS = [
  { label: "Percentage (%)", value: "percentage" },
  { label: "CGPA (10-point)", value: "cgpa" },
  { label: "GPA (4-point)", value: "gpa" },
  { label: "Letter Grade", value: "letter" },
];

export const LANGUAGE_PROFICIENCY = [
  { label: "Beginner", value: "beginner" },
  { label: "Intermediate", value: "intermediate" },
  { label: "Professional", value: "professional" },
  { label: "Fluent", value: "fluent" },
  { label: "Native", value: "native" },
];

export const SKILL_CATEGORIES = [
  {
    id: "technical",
    label: "Technical Skills",
    description: "Programming languages, frameworks and databases.",
    placeholder: "e.g. React, JavaScript",
    suggestions: [
      "JavaScript",
      "TypeScript",
      "React",
      "Node.js",
      "Express.js",
      "MongoDB",
      "SQL",
      "HTML",
      "CSS",
      "Tailwind CSS",
    ],
  },
  {
    id: "soft",
    label: "Soft Skills",
    description: "Interpersonal and professional abilities.",
    placeholder: "e.g. Communication",
    suggestions: [
      "Communication",
      "Problem Solving",
      "Teamwork",
      "Time Management",
      "Adaptability",
      "Leadership",
    ],
  },
  {
    id: "tools",
    label: "Tools & Platforms",
    description: "Development tools and platforms you use.",
    placeholder: "e.g. Git, Docker",
    suggestions: [
      "Git",
      "GitHub",
      "VS Code",
      "Postman",
      "Docker",
      "AWS",
      "Figma",
      "Vercel",
    ],
  },
];
