import {
  UserRound,
  AlignLeft,
  GraduationCap,
  BriefcaseBusiness,
  FolderCode,
  Code2,
  Award,
  Trophy,
  Languages,
} from "lucide-react";

export const BUILDER_SECTIONS = {
  personalInfo: {
    id: "personalInfo",
    label: "Personal Information",
    shortLabel: "Personal Info",
    description: "Add your professional contact information.",
    icon: UserRound,
  },

  summary: {
    id: "summary",
    label: "Professional Summary",
    shortLabel: "Summary",
    description: "Introduce yourself and highlight your strengths.",
    icon: AlignLeft,
  },

  education: {
    id: "education",
    label: "Education",
    shortLabel: "Education",
    description: "Add your academic qualifications.",
    icon: GraduationCap,
  },

  experience: {
    id: "experience",
    label: "Work Experience",
    shortLabel: "Experience",
    description: "Showcase your work experience and internships.",
    icon: BriefcaseBusiness,
  },

  projects: {
    id: "projects",
    label: "Projects",
    shortLabel: "Projects",
    description: "Highlight your best professional and personal projects.",
    icon: FolderCode,
  },

  skills: {
    id: "skills",
    label: "Skills",
    shortLabel: "Skills",
    description: "Add your technical skills, soft skills and tools.",
    icon: Code2,
  },

  certifications: {
    id: "certifications",
    label: "Certifications",
    shortLabel: "Certifications",
    description: "Add relevant certifications and professional training.",
    icon: Award,
  },

  achievements: {
    id: "achievements",
    label: "Achievements",
    shortLabel: "Achievements",
    description: "Highlight your awards and accomplishments.",
    icon: Trophy,
  },

  languages: {
    id: "languages",
    label: "Languages",
    shortLabel: "Languages",
    description: "Mention the languages you know.",
    icon: Languages,
  },
};

export const MOBILE_TABS = [
  { id: "sections", label: "Sections" },
  { id: "editor", label: "Edit" },
  { id: "preview", label: "Preview" },
];

export const PREVIEW_CONFIG = {
  minZoom: 25,
  maxZoom: 150,
  zoomStep: 10,
  defaultZoom: 75,

  // A4 dimensions at 96 CSS pixels per inch
  pageWidth: (210 / 25.4) * 96,
  pageHeight: (297 / 25.4) * 96,
};

export const SAVE_STATUS = {
  SAVING: "saving",
  SAVED: "saved",
  ERROR: "error",
};