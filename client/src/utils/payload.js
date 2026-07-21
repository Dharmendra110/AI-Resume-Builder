// src/utils/sanitizeResumePayload.js

export const sanitizeResumePayload = (
  resumeData,
  template,
  resumeType
) => {
  const {
    personalInfo,
    education,
    skills,
    projects,
    experience,
    certifications,
  } = resumeData || {};

  return {
    type: resumeType,
    template,

    personalInfo: {
      fullName: personalInfo?.fullName || "",
      email: personalInfo?.email || "",
      phone: personalInfo?.phone || "",
      location: personalInfo?.location || "",
      github:
        personalInfo?.githubURL ||
        personalInfo?.github ||
        "",
      linkedin:
        personalInfo?.linkedinURL ||
        personalInfo?.linkedin ||
        "",
      summary:
        personalInfo?.summary || "",
    },

    education: education || [],

    skills: {
      technical: skills?.technical || [],
      soft: skills?.soft || [],
      tools: skills?.tools || [],
    },

    projects: (projects || []).map((project) => ({
      title: project.title || "",

      description:
        project.desc ||
        project.description ||
        "",

      technologies: Array.isArray(
        project.technologies
      )
        ? project.technologies
        : project.techStack?.map(
            (item) => item.label
          ) || [],

      githubUrl:
        project.githubURL ||
        project.githubUrl ||
        "",

      liveUrl:
        project.deployLink ||
        project.liveUrl ||
        "",
    })),

    experience: experience || {},

    certifications: Array.isArray(certifications)
      ? certifications.map(
          (item) =>
            item?.name ||
            item?.label ||
            item?.title ||
            item
        )
      : [],
  };
};