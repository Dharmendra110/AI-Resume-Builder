import {
  getSafeResumeUrl,
} from "../../../utils/resumeFormatting.js";

const ResumeLink = ({
  href,
  children,
  domain,
  showAddress = false,
}) => {
  const safeUrl = getSafeResumeUrl(
    href,
    domain
  );

  if (!safeUrl) return null;

  const displayAddress = safeUrl
    .replace(/^https?:\/\//i, "")
    .replace(/\/$/, "");

  return (
    <a
      href={safeUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="resume-link"
    >
      {showAddress
        ? displayAddress
        : children || displayAddress}
    </a>
  );
};

export default ResumeLink;