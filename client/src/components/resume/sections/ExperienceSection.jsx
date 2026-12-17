import ResumeSection from "../common/ResumeSection.jsx";
import ResumeEntry from "../common/ResumeEntry.jsx";
import ResumeBulletList from "../common/ResumeBulletList.jsx";

import {
  getRenderableItems,
} from "../../../utils/resumeRendering.js";

import {
  joinText,
  formatOptionLabel,
  formatResumeDateRange,
} from "../../../utils/resumeFormatting.js";

const ExperienceSection = ({
  resume,
}) => {
  const items = getRenderableItems(
    resume,
    "experience"
  );

  if (!items.length) return null;

  return (
    <ResumeSection
      id="experience"
      title="Work Experience"
    >

      {items.map((item) => (
        <ResumeEntry
          key={item.id}

          title={item.jobTitle}

          subtitle={item.company}

          date={formatResumeDateRange(
            item.startDate,
            item.endDate,
            item.isCurrent
          )}

          meta={joinText([
            formatOptionLabel(
              item.employmentType
            ),

            item.location,
          ])}
        >

          <ResumeBulletList
            description={item.description}
          />

        </ResumeEntry>
      ))}

    </ResumeSection>
  );
};

export default ExperienceSection;