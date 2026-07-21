import React, { useContext } from "react";
import { ResumeContext } from "../../context/ResumeContext";

const TemplateTwo = ({ data }) => {
  const { resumeData } = useContext(ResumeContext);
  const displayData = data || resumeData;
  const {
    personalInfo = {},
    education = [],
    experience = [],
    projects = [],
    skills = { technical: [], soft: [], tools: [] },
  } = displayData || {};

  const githubUrl = personalInfo.githubURL || personalInfo.github || "";
  const linkedinUrl = personalInfo.linkedinURL || personalInfo.linkedin || "";

  return (
    <div className="flex justify-center bg-slate-100 py-5">
      <div
        className="bg-white shadow-lg text-gray-900 resume-container text-sm"
        style={{
          width: "210mm",
          minHeight: "297mm",
          padding: "12mm",
        }}
      >
        <div className="border-l-4 border-indigo-600 pl-4 mb-6">
          <h1 className="text-3xl font-bold">{personalInfo.fullName || ""}</h1>
          <p className="text-sm text-gray-600 mt-1">
            {[personalInfo.email, personalInfo.phone, personalInfo.location]
              .filter(Boolean)
              .join(" · ")}
          </p>
          {(linkedinUrl || githubUrl) && (
            <p className="text-sm mt-2">
              {linkedinUrl && (
                <a
                  href={linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-indigo-700 hover:underline"
                >
                  LinkedIn
                </a>
              )}
              {linkedinUrl && githubUrl && " | "}
              {githubUrl && (
                <a
                  href={githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-indigo-700 hover:underline"
                >
                  GitHub
                </a>
              )}
            </p>
          )}
        </div>

        {personalInfo.summary && (
          <section className="mb-5">
            <h2 className="text-sm font-bold uppercase tracking-wider text-indigo-600 mb-2">
              Summary
            </h2>
            <p className="text-sm leading-relaxed">{personalInfo.summary}</p>
          </section>
        )}

        {education.some((e) => e.school || e.degree) && (
          <section className="mb-5">
            <h2 className="text-sm font-bold uppercase tracking-wider text-indigo-600 mb-2">
              Education
            </h2>
            {education.map((edu, i) => (
              <div key={i} className="mb-2 text-sm">
                <p className="font-semibold">{edu.school}</p>
                <p className="text-gray-600">{edu.degree}</p>
              </div>
            ))}
          </section>
        )}

        {experience.some((e) => e.company || e.designation) && (
          <section className="mb-5">
            <h2 className="text-sm font-bold uppercase tracking-wider text-indigo-600 mb-2">
              Experience
            </h2>
            {experience.map((exp, i) => (
              <div key={i} className="mb-3 text-sm">
                <p className="font-semibold">{exp.designation}</p>
                <p className="text-gray-600">{exp.company}</p>
                {exp.desc && <p className="mt-1">{exp.desc}</p>}
              </div>
            ))}
          </section>
        )}

        {projects.some((p) => p.title) && (
          <section className="mb-5">
            <h2 className="text-sm font-bold uppercase tracking-wider text-indigo-600 mb-2">
              Projects
            </h2>
            {projects.map((proj, i) => (
              <div key={i} className="mb-2 text-sm">
                <p className="font-semibold">{proj.title}</p>
                {proj.desc && <p className="text-gray-600">{proj.desc}</p>}
              </div>
            ))}
          </section>
        )}

        {(skills.technical?.length > 0 ||
          skills.soft?.length > 0 ||
          skills.tools?.length > 0) && (
          <section>
            <h2 className="text-sm font-bold uppercase tracking-wider text-indigo-600 mb-2">
              Skills
            </h2>
            <div className="flex flex-wrap gap-2 text-xs">
              {[...skills.technical, ...skills.soft, ...skills.tools].map(
                (skill, i) => (
                  <span
                    key={i}
                    className="rounded-full bg-indigo-50 px-2 py-1 text-indigo-700"
                  >
                    {skill}
                  </span>
                ),
              )}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default TemplateTwo;
