import ResumeLink from "../common/ResumeLink.jsx";
import ResumeMeta from "../common/ResumeMeta.jsx";

import {
  cleanText,
  getSafeResumeUrl,
} from "../../../utils/resumeFormatting.js";

const PersonalInfoSection = ({
  resume,
  showLinkAddresses = true,
}) => {
  const info = resume.personalInfo ?? {};

  const links = [
    {
      id: "github",
      label: "GitHub",
      href: getSafeResumeUrl(
        info.githubUrl,
        "github.com"
      ),
    },
    {
      id: "linkedin",
      label: "LinkedIn",
      href: getSafeResumeUrl(
        info.linkedinUrl,
        "linkedin.com"
      ),
    },
    {
      id: "portfolio",
      label: "Portfolio",
      href: getSafeResumeUrl(
        info.portfolioUrl
      ),
    },
  ].filter(
    (link) => link.href
  );

  return (
    <header
      className="resume-personal-info"
      data-resume-section="personalInfo"
    >

      {cleanText(info.fullName) && (
        <h1 className="resume-name">
          {cleanText(info.fullName)}
        </h1>
      )}

      {cleanText(info.jobTitle) && (
        <p className="resume-job-title">
          {cleanText(info.jobTitle)}
        </p>
      )}

      <ResumeMeta
        values={[
          info.email,
          info.phone,
          info.location,
        ]}
        className="resume-contact"
        separator=" | "
      />

      {links.length > 0 && (
        <div className="resume-profile-links">

          {links.map((link) => (
            <ResumeLink
              key={link.id}
              href={link.href}
              showAddress={showLinkAddresses}
            >
              {link.label}
            </ResumeLink>
          ))}

        </div>
      )}

    </header>
  );
};

export default PersonalInfoSection;