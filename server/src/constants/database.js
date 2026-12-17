export const USER_ROLES = Object.freeze({
  USER: "user",
  ADMIN: "admin",
});

export const USER_ROLE_VALUES =
  Object.values(USER_ROLES);

export const SCHEMA_VERSION = 1;

export const DATABASE_LIMITS = Object.freeze({
  userName: 100,

  email: 254,

  passwordBytes: 72,

  resumeTitle: 100,

  shortText: 150,

  mediumText: 300,

  url: 2048,

  summary: 600,

  description: 6000,

  education: 20,

  experience: 20,

  projects: 30,

  certifications: 30,

  achievements: 30,

  languages: 20,

  skillsPerCategory: 100,

  technologies: 50,
});