import {
  sanitizeText,
  minimizePersonalData,
  sanitizeStringArray,
} from "./sanitizeAIInput.js";

function safeText(value, max = 6000) {
  return minimizePersonalData(
    value,
    max
  );
}

export function buildResumeContext(
  resume
) {
  return {
    resumeType:
      resume.resumeType === "experienced"
        ? "experienced"
        : "fresher",

    jobTitle:
      safeText(
        resume.personalInfo?.jobTitle,
        150
      ),

    summary:
      safeText(resume.summary, 600),

    education:
      (resume.education ?? []).map(item => ({
        id: item.id,

        institution:
          safeText(item.institution, 200),

        degree:
          safeText(item.degree, 150),

        fieldOfStudy:
          safeText(item.fieldOfStudy, 150),

        grade:
          sanitizeText(item.grade, 30),

        gradeType:
          sanitizeText(item.gradeType, 30),

        startDate:
          sanitizeText(item.startDate, 7),

        endDate:
          sanitizeText(item.endDate, 7),

        isCurrent:
          Boolean(item.isCurrent),

        description:
          safeText(item.description),
      })),

    experience:
      (resume.experience ?? []).map(item => ({
        id: item.id,

        company:
          safeText(item.company, 200),

        jobTitle:
          safeText(item.jobTitle, 150),

        employmentType:
          safeText(item.employmentType, 50),

        startDate:
          sanitizeText(item.startDate, 7),

        endDate:
          sanitizeText(item.endDate, 7),

        isCurrent:
          Boolean(item.isCurrent),

        description:
          safeText(item.description),
      })),

    projects:
      (resume.projects ?? []).map(item => ({
        id: item.id,

        title:
          safeText(item.title, 200),

        technologies:
          sanitizeStringArray(
            item.technologies,
            50
          ),

        description:
          safeText(item.description),
      })),

    skills: {
      technical:
        sanitizeStringArray(
          resume.skills?.technical
        ),

      soft:
        sanitizeStringArray(
          resume.skills?.soft
        ),

      tools:
        sanitizeStringArray(
          resume.skills?.tools
        ),
    },

    certifications:
      (resume.certifications ?? []).map(item => ({
        name:
          safeText(item.name, 200),

        issuer:
          safeText(item.issuer, 150),
      })),

    achievements:
      (resume.achievements ?? []).map(item => ({
        id: item.id,

        title:
          safeText(item.title, 200),

        description:
          safeText(item.description),
      })),

    languages:
      (resume.languages ?? []).map(item => ({
        name:
          safeText(item.name, 80),

        proficiency:
          safeText(item.proficiency, 80),
      })),
  };
}

export function buildItemContext(
  resumeContext,
  section,
  itemId
) {
  if (
    !["experience", "projects"]
      .includes(section)
  ) {
    return null;
  }

  return resumeContext[section]?.find(
    item => item.id === itemId
  ) ?? null;
}