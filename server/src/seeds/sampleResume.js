import {
  randomUUID,
} from "node:crypto";

import {
  getDefaultSectionOrder,
  getTemplateCustomization,
} from "../constants/resume.js";


export const DEMO_RESUME_ID =
  "9b1609ea-b8e0-4c32-a514-7d0667de5bf1";


export function createSampleResume() {
  return {
    id: DEMO_RESUME_ID,

    title:
      "Full Stack Developer Resume",

    resumeType: "fresher",

    personalInfo: {
      fullName:
        "Alex Morgan",

      jobTitle:
        "Full Stack Developer",

      email:
        "alex@example.com",

      phone:
        "+91 9876543210",

      location:
        "Hyderabad, India",

      githubUrl:
        "https://github.com/example",

      linkedinUrl: "",

      portfolioUrl: "",
    },

    summary:
      "Computer Science graduate with practical experience in React, Node.js, Express and MongoDB. Interested in developing scalable, responsive and user-friendly web applications.",

    education: [
      {
        id: randomUUID(),

        institution:
          "Example Engineering College",

        degree:
          "Bachelor of Technology",

        fieldOfStudy:
          "Computer Science",

        location:
          "India",

        startDate:
          "2021-08",

        endDate:
          "2025-06",

        isCurrent: false,

        grade: "7.56",

        gradeType: "cgpa",

        description: "",
      },
    ],

    experience: [
      {
        id: randomUUID(),

        company:
          "Example Software Solutions",

        jobTitle:
          "Software Developer Intern",

        employmentType:
          "Internship",

        location:
          "Hyderabad",

        startDate:
          "2026-01",

        endDate:
          "2026-04",

        isCurrent: false,

        description:
          "Developed reusable React components.\nIntegrated REST APIs into frontend applications.\nCollaborated with a software development team.",
      },
    ],

    projects: [
      {
        id: randomUUID(),

        title:
          "AI Resume Builder",

        technologies: [
          "React",
          "Node.js",
          "Express",
          "MongoDB",
          "Tailwind CSS",
        ],

        githubUrl: "",

        liveUrl: "",

        startDate:
          "2026-04",

        endDate: "",

        description:
          "Implemented dynamic resume forms and reusable templates.\nDeveloped real-time resume preview and PDF export functionality.",
      },

      {
        id: randomUUID(),

        title:
          "Task Management Application",

        technologies: [
          "React",
          "Express",
          "MongoDB",
        ],

        githubUrl: "",

        liveUrl: "",

        startDate:
          "2026-02",

        endDate:
          "2026-03",

        description:
          "Developed CRUD operations for managing tasks.\nImplemented responsive user interface components.",
      },
    ],

    skills: {
      technical: [
        "JavaScript",
        "React",
        "Node.js",
        "Express",
        "MongoDB",
        "HTML",
        "CSS",
      ],

      soft: [
        "Communication",
        "Problem Solving",
        "Teamwork",
      ],

      tools: [
        "Git",
        "GitHub",
        "Postman",
        "VS Code",
      ],
    },

    certifications: [
      {
        id: randomUUID(),

        name:
          "Full Stack Web Development",

        issuer:
          "Example Training Institute",

        issueDate:
          "2026-04",

        expiryDate: "",

        credentialId: "",

        credentialUrl: "",
      },
    ],

    achievements: [
      {
        id: randomUUID(),

        title:
          "College Coding Competition Finalist",

        issuer:
          "Example Engineering College",

        date:
          "2025-02",

        description:
          "Participated in a college-level programming competition.",
      },
    ],

    languages: [
      {
        id: randomUUID(),

        name: "Hindi",

        proficiency: "Native",
      },

      {
        id: randomUUID(),

        name: "English",

        proficiency:
          "Professional Working",
      },
    ],

    template: "developer",

    customization:
      getTemplateCustomization(
        "developer"
      ),

    sectionOrder:
      getDefaultSectionOrder(
        "fresher"
      ),

    hiddenSections: [],

    isFavorite: true,
  };
}