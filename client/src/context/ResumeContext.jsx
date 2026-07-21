import React, { createContext, useEffect, useState } from "react";
import {
  getRecentResume,
  hasResumeContent,
  saveRecentResume,
} from "../utils/recentResume";

export const ResumeContext = createContext();

export const defaultResumeData = {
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
};

const stored = getRecentResume();

export const ResumeProvider = ({ children }) => {
  const [resumeData, setResumeData] = useState(
    stored?.resumeData ?? defaultResumeData
  );
  const [resumeType, setResumeType] = useState(stored?.resumeType ?? "fresher");

  useEffect(() => {
    if (hasResumeContent(resumeData)) {
      saveRecentResume(resumeData, resumeType);
    }
  }, [resumeData, resumeType]);

  return (
    <ResumeContext.Provider
      value={{ resumeData, setResumeData, resumeType, setResumeType }}
    >
      {children}
    </ResumeContext.Provider>
  );
};

export default ResumeProvider;