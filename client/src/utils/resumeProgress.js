import {
  hasItemContent,
  toArray,
} from "./resumeUtils.js";

const FRESHER_WEIGHTS = {
  personalInfo: 25,
  summary: 15,
  education: 20,
  skills: 20,
  projects: 20,
};

const EXPERIENCED_WEIGHTS = {
  personalInfo: 25,
  summary: 15,
  experience: 35,
  skills: 15,
  education: 10,
};

// Check text value
const isFilled = (value) => {
  return (
    typeof value === "string" &&
    value.trim().length > 0
  );
};

// Calculate filled fields ratio
const getRatio = (values) => {
  if (!values.length) {
    return 0;
  }

  return (
    values.filter(Boolean).length /
    values.length
  );
};

// Calculate average completion of records
const getItemsRatio = (items, getChecks) => {
  const validItems = toArray(items).filter(
    hasItemContent
  );

  if (!validItems.length) {
    return 0;
  }

  const total = validItems.reduce(
    (sum, item) => {
      return sum + getRatio(
        getChecks(item)
      );
    },
    0
  );

  return total / validItems.length;
};

// Personal information
const getPersonalInfoRatio = (resume) => {
  const info = resume.personalInfo || {};

  return getRatio([
    isFilled(info.fullName),

    isFilled(info.email),

    isFilled(info.phone),

    isFilled(info.location),
  ]);
};

// Summary
const getSummaryRatio = (resume) => {
  return isFilled(resume.summary)
    ? 1
    : 0;
};

// Education
const getEducationRatio = (resume) => {
  return getItemsRatio(
    resume.education,
    (item) => [
      isFilled(item.institution),

      isFilled(item.degree),

      isFilled(item.startDate),

      item.isCurrent ||
        isFilled(item.endDate),
    ]
  );
};

// Experience
const getExperienceRatio = (resume) => {
  return getItemsRatio(
    resume.experience,
    (item) => [
      isFilled(item.company),

      isFilled(item.jobTitle),

      isFilled(item.startDate),

      item.isCurrent ||
        isFilled(item.endDate),

      isFilled(item.description),
    ]
  );
};

// Projects
const getProjectsRatio = (resume) => {
  return getItemsRatio(
    resume.projects,
    (item) => [
      isFilled(item.title),

      isFilled(item.description),

      toArray(item.technologies).some(
        isFilled
      ),
    ]
  );
};

// Skills
const getSkillsRatio = (resume) => {
  const skills = resume.skills || {};

  const totalSkills = new Set(
    [
      ...toArray(skills.technical),
      ...toArray(skills.soft),
      ...toArray(skills.tools),
    ]
      .filter(isFilled)
      .map((skill) =>
        skill.trim().toLowerCase()
      )
  ).size;

  return Math.min(totalSkills / 5, 1);
};

// Main completion calculation
export const getResumeProgress = (resume) => {
  const data = resume || {};

  const weights =
    data.resumeType === "experienced"
      ? EXPERIENCED_WEIGHTS
      : FRESHER_WEIGHTS;

  const ratios = {
    personalInfo: getPersonalInfoRatio(data),

    summary: getSummaryRatio(data),

    education: getEducationRatio(data),

    experience: getExperienceRatio(data),

    projects: getProjectsRatio(data),

    skills: getSkillsRatio(data),
  };

  const sections = Object.entries(weights).map(
    ([section, weight]) => {
      const ratio = ratios[section] || 0;

      return {
        section,

        weight,

        completion: Math.round(
          ratio * 100
        ),

        score: ratio * weight,

        completed: ratio === 1,
      };
    }
  );

  const percentage = Math.round(
    sections.reduce(
      (total, item) => total + item.score,
      0
    )
  );

  return {
    percentage,

    sections,

    completedSections: sections.filter(
      (item) => item.completed
    ).length,

    totalSections: sections.length,
  };
};

export const calculateResumeProgress = (
  resume
) => {
  return getResumeProgress(resume).percentage;
};