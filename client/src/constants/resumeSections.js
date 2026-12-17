export const RESUME_TYPES = {
  FRESHER: "fresher",
  EXPERIENCED: "experienced",
};

export const RESUME_SECTIONS = [
  {
    id: "personalInfo",
    label: "Personal Information",
    required: true,
  },
  {
    id: "summary",
    label: "Professional Summary",
    required: false,
  },
  {
    id: "education",
    label: "Education",
    required: false,
  },
  {
    id: "experience",
    label: "Work Experience",
    required: false,
  },
  {
    id: "projects",
    label: "Projects",
    required: false,
  },
  {
    id: "skills",
    label: "Skills",
    required: false,
  },
  {
    id: "certifications",
    label: "Certifications",
    required: false,
  },
  {
    id: "languages",
    label: "Languages",
    required: false,
  },
  {
    id: "achievements",
    label: "Achievements",
    required: false,
  },
];

export const FRESHER_SECTION_ORDER = [
  "personalInfo",
  "summary",
  "education",
  "skills",
  "projects",
  "experience",
  "certifications",
  "achievements",
  "languages",
];

export const EXPERIENCED_SECTION_ORDER = [
  "personalInfo",
  "summary",
  "experience",
  "skills",
  "projects",
  "education",
  "certifications",
  "achievements",
  "languages",
];

export const getDefaultSectionOrder = (
  resumeType = RESUME_TYPES.FRESHER
) => {
  return resumeType === RESUME_TYPES.EXPERIENCED
    ? [...EXPERIENCED_SECTION_ORDER]
    : [...FRESHER_SECTION_ORDER];
};