import { DEFAULT_CUSTOMIZATION } from "./customization.js";

import { DEFAULT_TEMPLATE } from "./templates.js";

import { RESUME_TYPES, getDefaultSectionOrder } from "./resumeSections.js";

export const SCHEMA_VERSION = 1;

// Generate unique ID
export const createId = () => {
  return crypto.randomUUID();
};

// Personal Information
export const createPersonalInfo = () => ({
  fullName: "",
  jobTitle: "",
  email: "",
  phone: "",
  location: "",
  githubUrl: "",
  linkedinUrl: "",
  portfolioUrl: "",
});

// Education
export const createEducation = () => ({
  id: createId(),
  institution: "",
  degree: "",
  fieldOfStudy: "",
  location: "",
  startDate: "",
  endDate: "",
  isCurrent: false,
  grade: "",
  gradeType: "",
  description: "",
});

// Experience
export const createExperience = () => ({
  id: createId(),
  company: "",
  jobTitle: "",
  employmentType: "",
  location: "",
  startDate: "",
  endDate: "",
  isCurrent: false,
  description: "",
});

// Projects
export const createProject = () => ({
  id: createId(),
  title: "",
  technologies: [],
  githubUrl: "",
  liveUrl: "",
  startDate: "",
  endDate: "",
  description: "",
});

// Skills
export const createSkills = () => ({
  technical: [],
  soft: [],
  tools: [],
});

// Certifications
export const createCertification = () => ({
  id: createId(),
  name: "",
  issuer: "",
  issueDate: "",
  expiryDate: "",
  credentialId: "",
  credentialUrl: "",
});

// Languages
export const createLanguage = () => ({
  id: createId(),
  name: "",
  proficiency: "",
});

// Achievements
export const createAchievement = () => ({
  id: createId(),
  title: "",
  issuer: "",
  date: "",
  description: "",
});

// Complete Resume
export const createDefaultResume = (resumeType = RESUME_TYPES.FRESHER) => {
  const type =
    resumeType === RESUME_TYPES.EXPERIENCED
      ? RESUME_TYPES.EXPERIENCED
      : RESUME_TYPES.FRESHER;

  return {
    id: createId(),
    isFavorite: false,
    schemaVersion: SCHEMA_VERSION,

    title:
      type === RESUME_TYPES.EXPERIENCED
        ? "Experienced Resume"
        : "Fresher Resume",

    resumeType: type,

    personalInfo: createPersonalInfo(),

    summary: "",

    education: [],

    experience: [],

    projects: [],

    skills: createSkills(),

    certifications: [],

    languages: [],

    achievements: [],

    template: DEFAULT_TEMPLATE,

    customization: {
      ...DEFAULT_CUSTOMIZATION,
    },

    sectionOrder: getDefaultSectionOrder(type),

    hiddenSections: [],
  };
};
