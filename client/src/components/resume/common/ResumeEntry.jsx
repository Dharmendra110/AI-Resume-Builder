import {
  cleanText,
} from "../../../utils/resumeFormatting.js";

const ResumeEntry = ({
  title,
  subtitle,
  date,
  meta,
  children,
}) => {
  const hasHeading =
    cleanText(title) ||
    cleanText(subtitle) ||
    cleanText(date);

  return (
    <div
      className="resume-entry"
      data-resume-entry=""
    >
      {hasHeading && (
        <div className="resume-entry-heading">

          <div className="resume-entry-identity">

            {cleanText(title) && (
              <h3 className="resume-entry-title">
                {cleanText(title)}
              </h3>
            )}

            {cleanText(subtitle) && (
              <p className="resume-entry-subtitle">
                {cleanText(subtitle)}
              </p>
            )}

          </div>

          {cleanText(date) && (
            <p className="resume-entry-date">
              {cleanText(date)}
            </p>
          )}

        </div>
      )}

      {cleanText(meta) && (
        <p className="resume-entry-meta">
          {cleanText(meta)}
        </p>
      )}

      {children && (
        <div className="resume-entry-content">
          {children}
        </div>
      )}

    </div>
  );
};

export default ResumeEntry;