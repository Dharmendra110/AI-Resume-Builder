import {
  createId,
  createEducation,
  createExperience,
  createProject,
} from "../constants/defaultResume.js";

import {
  normalizeMonth,
  normalizeUrl,
} from "./resumeUtils.js";

// Convert new template ID into old template ID
export const toLegacyTemplate = (template) => {
  return template === "modern"
    ? "template2"
    : "template1";
};

// Convert canonical resume into legacy format
export const toLegacyResume = (resume) => {
  const {
    personalInfo,
    education,
    experience,
    projects,
    ...rest
  } = structuredClone(resume);

  const {
    githubUrl,
    linkedinUrl,
    portfolioUrl,
    ...personal
  } = personalInfo;

  return {
    ...rest,

    personalInfo: {
      ...personal,

      githubURL: normalizeUrl(githubUrl),

      linkedinURL: normalizeUrl(linkedinUrl),

      portfolioURL: normalizeUrl(portfolioUrl),

      summary: resume.summary,
    },

    education: education.map((item) => {
      const {
        institution,
        grade,
        ...other
      } = item;

      return {
        ...other,

        school: institution,

        percentage: grade,
      };
    }),

    experience: experience.map((item) => {
      const {
        jobTitle,
        isCurrent,
        description,
        ...other
      } = item;

      return {
        ...other,

        designation: jobTitle,

        isCurrentCompany: isCurrent,

        desc: description,
      };
    }),

    projects: projects.map((item) => {
      const {
        githubUrl,
        liveUrl,
        description,
        ...other
      } = item;

      return {
        ...other,

        githubURL: normalizeUrl(githubUrl),

        deployLink: normalizeUrl(liveUrl),

        desc: description,
      };
    }),
  };
};

// Convert legacy form data into canonical state
export const fromLegacyResume = (
  legacy,
  previous
) => {
  const personal = legacy.personalInfo || {};

  const {
    githubURL,
    linkedinURL,
    portfolioURL,
    summary,
    ...personalFields
  } = personal;

  return {
    ...previous,

    personalInfo: {
      ...previous.personalInfo,
      ...personalFields,

      githubUrl: githubURL ?? "",

      linkedinUrl: linkedinURL ?? "",

      portfolioUrl:
        portfolioURL ??
        previous.personalInfo.portfolioUrl ??
        "",
    },

    summary: summary ?? "",

    education: (legacy.education || []).map(
      (item) => {
        const {
          school,
          percentage,
          ...other
        } = item;

        return {
          ...createEducation(),
          ...other,

          id: item.id || createId(),

          institution: school ?? "",

          grade: percentage ?? "",

          startDate: normalizeMonth(
            item.startDate
          ),

          endDate: normalizeMonth(
            item.endDate
          ),
        };
      }
    ),

    experience: (legacy.experience || []).map(
      (item) => {
        const {
          designation,
          isCurrentCompany,
          desc,
          ...other
        } = item;

        return {
          ...createExperience(),
          ...other,

          id: item.id || createId(),

          jobTitle: designation ?? "",

          isCurrent: Boolean(isCurrentCompany),

          description: desc ?? "",

          startDate: normalizeMonth(
            item.startDate
          ),

          endDate: isCurrentCompany
            ? ""
            : normalizeMonth(item.endDate),
        };
      }
    ),

    projects: (legacy.projects || []).map(
      (item) => {
        const {
          githubURL,
          deployLink,
          desc,
          ...other
        } = item;

        return {
          ...createProject(),
          ...other,

          id: item.id || createId(),

          githubUrl: githubURL ?? "",

          liveUrl: deployLink ?? "",

          description: desc ?? "",
        };
      }
    ),

    skills: legacy.skills || previous.skills,

    certifications:
      legacy.certifications ??
      previous.certifications,

    languages:
      legacy.languages ??
      previous.languages,

    achievements:
      legacy.achievements ??
      previous.achievements,
  };
};