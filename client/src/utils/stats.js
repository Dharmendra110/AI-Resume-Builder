const calculateScore = (data) => {
  let total = 0;
  let filled = 0;

  const check = (val) => {
    total++;
    if (val !== undefined && val !== null && val !== "") {
      filled++;
    }
  };

  // 1. Personal Info
  if (data.personalInfo) {
    check(data.personalInfo.fullName);
    check(data.personalInfo.email);
    check(data.personalInfo.phone);
    check(data.personalInfo.location);
    check(data.personalInfo.githubURL);
    check(data.personalInfo.linkedinURL);
    check(data.personalInfo.summary);
  }

  // 2. Education
  if (Array.isArray(data.education)) {
    data.education.forEach((edu) => {
      check(edu.school);
      check(edu.degree);
      check(edu.percentage);
      check(edu.startDate);
      check(edu.endDate);
    });
  }

  // 3. Experience
  if (Array.isArray(data.experience)) {
    data.experience.forEach((exp) => {
      check(exp.company);
      check(exp.designation);
      check(exp.startDate);
      check(exp.desc);

      if (!exp.isCurrentCompany) {
        check(exp.endDate);
      }
    });
  }

  // 4. Projects
  if (Array.isArray(data.projects)) {
    data.projects.forEach((proj) => {
      check(proj.title);
      check(proj.githubURL);
      check(proj.deployLink);
      check(proj.desc);

      total++;
      if (Array.isArray(proj.technologies) && proj.technologies.length > 0) {
        filled++;
      }
    });
  }

  // 5. Skills
  if (data.skills) {
    Object.values(data.skills).forEach((arr) => {
      total++;
      if (Array.isArray(arr) && arr.length > 0) {
        filled++;
      }
    });
  }

  if (total === 0) return 0;
  return Math.round((filled / total) * 100);
};

export default calculateScore;
