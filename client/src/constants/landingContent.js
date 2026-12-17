import {
  Sparkles,
  FileCheck,
  LayoutTemplate,
  Eye,
  GraduationCap,
  Download,
  ClipboardList,
  FilePenLine,
} from "lucide-react";

export const APP_NAME = "ResumeAI";

export const NAV_LINKS = [
  {
    label: "Features",
    href: "#features",
  },
  {
    label: "Templates",
    href: "#templates",
  },
  {
    label: "How It Works",
    href: "#how-it-works",
  },
  {
    label: "FAQ",
    href: "#faq",
  },
];

export const LANDING_FEATURES = [
  {
    id: "ai-writing",
    icon: Sparkles,
    title: "AI Writing Assistance",
    description:
      "Get intelligent suggestions to improve your resume content and professional descriptions.",
    color: "violet",
  },
  {
    id: "ats-friendly",
    icon: FileCheck,
    title: "ATS-Friendly Layouts",
    description:
      "Create structured resumes with clear headings and readable content.",
    color: "emerald",
  },
  {
    id: "templates",
    icon: LayoutTemplate,
    title: "Professional Templates",
    description:
      "Choose from clean resume designs suited to different career stages.",
    color: "blue",
  },
  {
    id: "live-preview",
    icon: Eye,
    title: "Real-Time Preview",
    description:
      "See your resume update as you enter your personal and professional information.",
    color: "amber",
  },
  {
    id: "career-paths",
    icon: GraduationCap,
    title: "Built for Every Career Stage",
    description:
      "Create a resume as a fresher, graduate or experienced professional.",
    color: "rose",
  },
  {
    id: "pdf-export",
    icon: Download,
    title: "PDF Export",
    description:
      "Use the print option to save your resume as a PDF ready for job applications.",
    color: "indigo",
  },
];

export const LANDING_TEMPLATES = [
  {
    id: "template1",
    name: "Classic",
    category: "Traditional",
    description:
      "A clean and structured layout for professional applications.",
    style: "classic",
  },
  {
    id: "template2",
    name: "Modern",
    category: "Contemporary",
    description:
      "A modern presentation for showcasing your skills and experience.",
    style: "modern",
  },
];

export const HOW_IT_WORKS = [
  {
    id: 1,
    icon: LayoutTemplate,
    title: "Choose Your Resume",
    description:
      "Select your career stage and a resume design that suits your goals.",
  },
  {
    id: 2,
    icon: ClipboardList,
    title: "Add Your Information",
    description:
      "Enter your education, skills, work experience and projects.",
  },
  {
    id: 3,
    icon: FilePenLine,
    title: "Improve Your Content",
    description:
      "Review your information and use AI assistance to refine your writing.",
  },
  {
    id: 4,
    icon: Download,
    title: "Export Your Resume",
    description:
      "Preview your final resume and save it as a PDF using the print option.",
  },
];

export const FAQ_ITEMS = [
  {
    id: 1,
    question: "Can freshers use ResumeAI?",
    answer:
      "Yes. ResumeAI supports fresher and experienced resume creation. Freshers can focus on education, technical skills, academic projects and achievements.",
  },
  {
    id: 2,
    question: "How does AI resume assistance work?",
    answer:
      "AI assistance helps improve the wording and presentation of your resume content. You should review every suggestion and ensure that it accurately represents your qualifications.",
  },
  {
    id: 3,
    question: "Are the resumes ATS-friendly?",
    answer:
      "The application aims to provide readable, structured resume layouts. However, compatibility varies between applicant tracking systems, and no template can guarantee selection.",
  },
  {
    id: 4,
    question: "Can I change my resume template?",
    answer:
      "Yes. You can switch between the available resume templates from the resume builder.",
  },
  {
    id: 5,
    question: "Can I download my resume as a PDF?",
    answer:
      "Yes. Open the resume print option and select Save as PDF in your browser's print dialog.",
  },
  {
    id: 6,
    question: "Do I need coding knowledge?",
    answer:
      "No. You can create your resume by filling in the provided forms and reviewing the live preview.",
  },
];

export const FOOTER_GROUPS = [
  {
    title: "Product",
    links: [
      { label: "Features", href: "#features" },
      { label: "Templates", href: "#templates" },
      {
        label: "How It Works",
        href: "#how-it-works",
      },
    ],
  },
  {
    title: "Get Started",
    links: [
      {
        label: "Create Resume",
        to: "/homepage",
      },
      {
        label: "Resume Workspace",
        to: "/homepage",
      },
      {
        label: "Frequently Asked Questions",
        href: "#faq",
      },
    ],
  },
];