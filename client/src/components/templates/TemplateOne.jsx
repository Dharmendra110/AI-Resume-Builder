import React, { useContext } from "react";
import { ResumeContext } from "../../context/ResumeContext";
import { formatDateForDisplay } from "../../utils/date.util";
const TemplateOne = ({ data }) => {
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
    <div className="flex justify-center bg-gray-200 py-5">
      {/* A4 CONTAINER */}
      <div
        className="bg-white shadow-lg text-gray-900 resume-container text-sm"
        style={{
          width: "210mm",
          minHeight: "297mm",
          padding: "10mm",
          // paddingRight: "10mm",
          // paddingTop: "0mm",
          paddingBottom: "10mm",
        }}
      >
        {/* HEADER */}
        <div className=" flex flex-col items-center  pb-3 mb-4">
          <h1 className="text-3xl font-bold ">{personalInfo.fullName || ""}</h1>

          <p className="mt-1 text-sm">
            {[personalInfo.phone, personalInfo.email, personalInfo.location]
              .filter(Boolean)
              .join(" | ")}

          {/*  Clickable Links (Name only) */}
            {(linkedinUrl || githubUrl) && " |"}
          <span className="text-sm p-1 mt-1">
            {linkedinUrl && (
              <a
                href={linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline"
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
                className="text-blue-600 hover:underline"
              >
                GitHub
              </a>
            )}
          </span>
          </p>

        </div>

        {/* SUMMARY */}
        {personalInfo.summary && (
          <Section title="Summary">
            <p>{personalInfo.summary}</p>
          </Section>
        )}

        {/* EDUCATION */}
        {education.some((e) => e.school) && (
          <Section title="Education">
            {education.map(
              (edu, i) =>
                edu.school && (
                  <div key={i} className="mb-2">
                    <div className="flex justify-between font-semibold">
                      <p>{edu.school}</p>
                      <p>
                        {formatDateForDisplay(edu.startDate)} -{" "}
                        {formatDateForDisplay(edu.endDate)}
                      </p>
                    </div>

                    <div className="flex justify-between">
                      <p>{edu.degree}</p>
                      <p>{edu.cgpa || edu.percentage}</p>
                    </div>
                  </div>
                ),
            )}
          </Section>
        )}

        {/* EXPERIENCE */}
        {experience.some((e) => e.company) && (
          <Section title="Experience">
            {experience.map(
              (exp, i) =>
                exp.company && (
                  <div key={i} className="mb-3">
                    <div className="flex justify-between font-semibold">
                      <p>{exp.company}</p>
                      <p>
                        {formatDateForDisplay(exp.startDate)} -{" "}
                        {exp.isCurrentCompany
                          ? "Present"
                          : formatDateForDisplay(exp.endDate)}
                      </p>
                    </div>

                    <p className="italic">{exp.designation}</p>

                    <ul className="list-disc ml-5 mt-1">
                      {exp.desc
                        ?.split("\n")
                        .filter(Boolean)
                        .map((point, idx) => (
                          <li key={idx}>{point}</li>
                        ))}
                    </ul>
                  </div>
                ),
            )}
          </Section>
        )}

        {/* PROJECTS */}
        {projects.some((p) => p.title) && (
          <Section title="Projects">
            {projects.map(
              (proj, i) =>
                proj.title && (
                  <div key={i} className="mb-3">
                    <div className="font-semibold">
                      {proj.title}{" "}
                      {proj.technologies.length > 0 && (
                        <span className="font-normal text-gray-600">
                          | {proj.technologies.join(", ")}
                        </span>
                      )}
                    </div>

                    {/* ✅ FIXED LINKS */}
                    <div className="text-xs mt-1">
                      {proj.githubURL && (
                        <a
                          href={proj.githubURL}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline mr-2"
                        >
                          GitHub
                        </a>
                      )}

                      {proj.githubURL && proj.deployLink && " | "}

                      {proj.deployLink && (
                        <a
                          href={proj.deployLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-green-600 hover:underline ml-2"
                        >
                          Demo
                        </a>
                      )}
                    </div>

                    <ul className="list-disc ml-5 mt-1">
                      {proj.desc
                        ?.split("\n")
                        .filter(Boolean)
                        .map((point, idx) => (
                          <li key={idx}>{point}</li>
                        ))}
                    </ul>
                  </div>
                ),
            )}
          </Section>
        )}

        {/* TECHNICAL SKILLS */}
        {(skills.technical.length > 0 || skills.tools.length > 0) && (
          <Section title="Technical Skills">
            {skills.technical.length > 0 && (
              <p>
                <strong>Technical:</strong> {skills.technical.join(", ")}
              </p>
            )}

            {skills.tools.length > 0 && (
              <p>
                <strong>Tools:</strong> {skills.tools.join(", ")}
              </p>
            )}
          </Section>
        )}

        {/* SOFT SKILLS */}
        {skills.soft.length > 0 && (
          <Section title="Skills">
            <ul className="list-disc ml-5">
              {skills.soft.map((skill, i) => (
                <li key={i}>{skill}</li>
              ))}
            </ul>
          </Section>
        )}
      </div>
    </div>
  );
};

export default TemplateOne;

/* Reusable Section Component */
const Section = ({ title, children }) => (
  <div className="mb-4">
    <h2 className="font-bold text-lg border-b mb-2">{title}</h2>
    {children}
  </div>
);
