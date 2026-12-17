import ResumeSection from "../common/ResumeSection.jsx";

import {
  getRenderableItems,
} from "../../../utils/resumeRendering.js";

import {
  cleanText,
  formatOptionLabel,
  joinText,
} from "../../../utils/resumeFormatting.js";

const LanguagesSection = ({
  resume,
}) => {
  const items = getRenderableItems(
    resume,
    "languages"
  );

  if (!items.length) return null;

  const languages = items.map(
    (item) =>
      joinText(
        [
          cleanText(item.name),

          formatOptionLabel(
            item.proficiency
          ),
        ],
        " — "
      )
  );

  return (
    <ResumeSection
      id="languages"
      title="Languages"
    >
      <p className="resume-paragraph">
        {languages.join(" | ")}
      </p>
    </ResumeSection>
  );
};

export default LanguagesSection;