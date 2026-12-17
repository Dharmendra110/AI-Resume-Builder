import ResumeSection from "../common/ResumeSection.jsx";

import {
  cleanText,
} from "../../../utils/resumeFormatting.js";

const SummarySection = ({
  resume,
}) => {
  const summary =
    cleanText(resume.summary);

  if (!summary) return null;

  return (
    <ResumeSection
      id="summary"
      title="Professional Summary"
    >
      <p className="resume-paragraph">
        {summary}
      </p>
    </ResumeSection>
  );
};

export default SummarySection;