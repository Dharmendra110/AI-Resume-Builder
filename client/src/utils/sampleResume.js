import {
  createDefaultResume,
  createEducation,
  createExperience,
  createProject,
  createCertification,
  createLanguage,
  createAchievement,
} from "../constants/defaultResume.js";

import {
  RESUME_TYPES,
} from "../constants/resumeSections.js";

export const createSampleResume = (
  resumeType = RESUME_TYPES.FRESHER
) => {
  const resume = createDefaultResume(resumeType);

  const isExperienced =
    resume.resumeType === RESUME_TYPES.EXPERIENCED;

  return {
    ...resume,

    title: "Sample Software Developer Resume",

    personalInfo: {
      fullName: "Alex Johnson",

      jobTitle: isExperienced
        ? "Full Stack Developer"
        : "MERN Stack Developer",

      email: "alex@example.com",

      phone: "+91 90000 00000",

      location: "Hyderabad, India",

      githubUrl: "https://github.com/example",

      linkedinUrl: "https://linkedin.com/in/example",

      portfolioUrl: "https://example.com",
    },

    summary: isExperienced
      ? "Full stack developer with experience in building responsive web applications and RESTful APIs using React, Node.js, Express.js and MongoDB."
      : "Engineering graduate with a strong foundation in JavaScript and MERN stack development. Interested in building responsive, maintainable and user-friendly web applications.",

    education: [
      {
        ...createEducation(),

        institution: "ABC Institute of Technology",

        degree: "Bachelor of Technology",

        fieldOfStudy: "Computer Science",

        location: "India",

        startDate: "2020-08",

        endDate: "2024-05",

        grade: "8.5/10",

        gradeType: "cgpa",
      },
    ],

    experience: [
      {
        ...createExperience(),

        company: "Example Technologies",

        jobTitle: isExperienced
          ? "Software Developer"
          : "Software Developer Intern",

        employmentType: isExperienced
          ? "Full-time"
          : "Internship",

        location: "Hyderabad, India",

        startDate: isExperienced
          ? "2024-07"
          : "2026-01",

        endDate: "",

        isCurrent: true,

        description: [
          "Developed reusable React components for responsive web applications.",
          "Implemented RESTful APIs using Node.js and Express.js.",
          "Collaborated with team members using Git and GitHub.",
        ].join("\n"),
      },
    ],

    projects: [
      {
        ...createProject(),

        title: "AI Resume Builder",

        technologies: [
          "React",
          "Tailwind CSS",
          "Node.js",
          "Express.js",
          "MongoDB",
        ],

        githubUrl: "https://github.com/example",

        liveUrl: "https://example.com",

        description: [
          "Developed a resume builder with dynamic forms and live preview.",
          "Integrated AI-powered resume content suggestions.",
          "Implemented customizable templates and PDF export functionality.",
        ].join("\n"),
      },

      {
        ...createProject(),

        title: "Task Management Application",

        technologies: [
          "React",
          "Express.js",
          "MongoDB",
          "JWT",
        ],

        githubUrl: "https://github.com/example",

        description: [
          "Built a full stack application for creating and managing tasks.",
          "Implemented user authentication and protected API routes.",
        ].join("\n"),
      },
    ],

    skills: {
      technical: [
        "HTML",
        "CSS",
        "JavaScript",
        "React",
        "Node.js",
        "Express.js",
        "MongoDB",
        "REST APIs",
      ],

      soft: [
        "Communication",
        "Problem Solving",
        "Teamwork",
      ],

      tools: [
        "Git",
        "GitHub",
        "VS Code",
        "Postman",
      ],
    },

    certifications: [
      {
        ...createCertification(),

        name: "Full Stack Web Development",

        issuer: "Example Learning Academy",

        issueDate: "2025-06",
      },
    ],

    languages: [
      {
        ...createLanguage(),

        name: "English",

        proficiency: "Professional",
      },

      {
        ...createLanguage(),

        name: "Hindi",

        proficiency: "Native",
      },
    ],

    achievements: [
      {
        ...createAchievement(),

        title: "Academic Project Presentation",

        issuer: "ABC Institute of Technology",

        date: "2024-04",

        description:
          "Presented a full stack web application during the academic project exhibition.",
      },
    ],
  };
};