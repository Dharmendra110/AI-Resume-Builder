import {
  LayoutDashboard,
  Files,
  LayoutTemplate,
  House,
  GraduationCap,
  BriefcaseBusiness,
  ScanSearch,
} from "lucide-react";

export const DASHBOARD_NAVIGATION = [
  {
    id: "overview",
    label: "Overview",
    icon: LayoutDashboard,
    to: "/homepage",
  },
  {
    id: "resumes",
    label: "My Resumes",
    icon: Files,
    to: "/homepage#my-resumes",
  },
  {
    id: "templates",
    label: "Templates",
    icon: LayoutTemplate,
    to: "/templates",
  },
  {
    id: "home",
    label: "Home",
    icon: House,
    to: "/",
  },
];

export const CAREER_TOOLS = [
  {
    id: "ats-analyzer",
    label: "ATS Analyzer",
    to: "/ats",
    icon: ScanSearch,
  },
];

export const RESUME_TYPE_OPTIONS = [
  {
    id: "fresher",
    title: "Fresher / Graduate",
    description:
      "Highlight your education, technical skills, projects and achievements.",
    icon: GraduationCap,
    color: "indigo",
    defaultTitle: "Fresher Resume",
  },
  {
    id: "experienced",
    title: "Experienced Professional",
    description:
      "Showcase your professional experience, accomplishments and career growth.",
    icon: BriefcaseBusiness,
    color: "violet",
    defaultTitle: "Professional Resume",
  },
];

export const RESUME_FILTER_OPTIONS = [
  { label: "All Resumes", value: "all" },
  { label: "Fresher", value: "fresher" },
  { label: "Experienced", value: "experienced" },
];

export const RESUME_SORT_OPTIONS = [
  { label: "Recently Updated", value: "latest" },
  { label: "Oldest Updated", value: "oldest" },
  { label: "Title: A to Z", value: "az" },
  { label: "Title: Z to A", value: "za" },
];

export const MAX_RESUME_TITLE_LENGTH = 80;
