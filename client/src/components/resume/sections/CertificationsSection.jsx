import ResumeSection from "../common/ResumeSection.jsx";
import ResumeEntry from "../common/ResumeEntry.jsx";
import ResumeLink from "../common/ResumeLink.jsx";

import {
  getRenderableItems,
} from "../../../utils/resumeRendering.js";

import {
  cleanText,
  formatResumeMonth,
  getSafeResumeUrl,
  joinText,
} from "../../../utils/resumeFormatting.js";

const CertificationsSection = ({
  resume,
}) => {
  const items = getRenderableItems(
    resume,
    "certifications"
  );

  if (!items.length) return null;

  return (
    <ResumeSection
      id="certifications"
      title="Certifications"
    >

      {items.map((item) => {
        const issueDate =
          formatResumeMonth(
            item.issueDate
          );

        const expiryDate =
          formatResumeMonth(
            item.expiryDate
          );

        const credentialUrl =
          getSafeResumeUrl(
            item.credentialUrl
          );

        return (
          <ResumeEntry
            key={item.id}
            title={item.name}
            subtitle={item.issuer}

            date={joinText([
              issueDate
                ? `Issued ${issueDate}`
                : "",

              expiryDate
                ? `Expires ${expiryDate}`
                : "",
            ])}
          >

            {cleanText(item.credentialId) && (
              <p className="resume-meta">
                Credential ID:{" "}

                {cleanText(item.credentialId)}
              </p>
            )}

            {credentialUrl && (
              <ResumeLink
                href={credentialUrl}
              >
                View Credential
              </ResumeLink>
            )}

          </ResumeEntry>
        );
      })}

    </ResumeSection>
  );
};

export default CertificationsSection;