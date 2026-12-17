import { createCategory, scoreChecks } from "../../../utils/ats/scoreUtils.js";

const filled = (value) => typeof value === "string" && Boolean(value.trim());

export function analyzeCompleteness(resume) {
  const personal = resume.personalInfo ?? {};

  const education = resume.education ?? [];

  const experience = resume.experience ?? [];

  const projects = resume.projects ?? [];

  const skills = [
    ...(resume.skills?.technical ?? []),
    ...(resume.skills?.soft ?? []),
    ...(resume.skills?.tools ?? []),
  ].filter(filled);

  const checks = [
    {
      id: "full_name",
      label: "Full name provided",
      passed: filled(personal.fullName),
    },

    {
      id: "email",
      label: "Valid email address",
      passed: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(personal.email ?? ""),
    },

    {
      id: "phone",
      label: "Phone number provided",
      passed:
        /^\+?[\d\s()-]{7,25}$/.test(personal.phone ?? "") &&
        (personal.phone ?? "").replace(/\D/g, "").length >= 7,
    },

    {
      id: "job_title",
      label: "Target job title provided",
      passed: filled(personal.jobTitle),
    },

    {
      id: "summary",
      label: "Professional summary",
      passed: (resume.summary ?? "").trim().length >= 40,
    },

    {
      id: "education",
      label: "Complete education record",
      passed: education.some(
        (item) => filled(item.institution) && filled(item.degree),
      ),
    },

    {
      id: "skills",
      label: "Relevant skills listed",
      passed: new Set(skills.map((s) => s.trim().toLowerCase())).size >= 3,
    },
  ];

  if (resume.resumeType === "experienced") {
    checks.push({
      id: "experience",
      label: "Complete experience record",
      passed: experience.some(
        (item) =>
          filled(item.company) &&
          filled(item.jobTitle) &&
          filled(item.startDate) &&
          (item.isCurrent || filled(item.endDate)) &&
          filled(item.description),
      ),
    });
  } else {
    checks.push({
      id: "projects",
      label: "Project or internship evidence",
      passed:
        projects.some(
          (item) => filled(item.title) && filled(item.description),
        ) ||
        experience.some(
          (item) => filled(item.jobTitle) && filled(item.description),
        ),
    });
  }

  return createCategory("completeness", scoreChecks(checks), { checks });
}
