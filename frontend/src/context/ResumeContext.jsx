import React, { createContext, useState } from "react";

export const ResumeContext = createContext();

export const ResumeProvider = ({ children }) => {
  const [resumeData, setResumeData] = useState({
    personalInfo: {
      fullName: "",
      email: "",
      phone: "",
      location: "",
      githubURL: "",
      linkedinURL: "",
      summary: "",
    },
    education: [
      {
        school: "",
        degree: "",
        percentage: "",
        startDate: null,
        endDate: null,
      },
    ],
    experience: [
      {
        company: "",
        designation: "",
        isCurrentCompany: false,
        startDate: null,
        endDate: null,
        desc: "",
      },
    ],
    projects: [
      {
        title: "",
        technologies: [],
        githubURL: "",
        deployLink: "",
        desc: "",
      },
    ],
    skills: {
      technical: [],
      soft: [],
      tools: [],
    },
  });

  return (
    <ResumeContext.Provider value={{ resumeData, setResumeData }}>
      {children}
    </ResumeContext.Provider>
  );
};

export default ResumeProvider;