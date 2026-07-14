export const sanitizeResumePayload = (resumeData) => {
  return {
    personalInfo: { ...resumeData.personalInfo },
    education: resumeData.education.map(edu => ({
      ...edu,
      startDate: edu.startDate ? new Date(edu.startDate).toISOString() : null,
      endDate: edu.endDate ? new Date(edu.endDate).toISOString() : null,
    })),
    experience: resumeData.experience.map(exp => ({
      ...exp,
      startDate: exp.startDate ? new Date(exp.startDate).toISOString() : null,
      endDate: exp.endDate && !exp.isCurrentCompany ? new Date(exp.endDate).toISOString() : null,
    })),
    projects: resumeData.projects.map(proj => ({ ...proj })),
    skills: { ...resumeData.skills }
  };
};