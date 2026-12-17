import ResumeSection from "../common/ResumeSection.jsx";
import ResumeEntry from "../common/ResumeEntry.jsx";
import ResumeBulletList from "../common/ResumeBulletList.jsx";

import {
  getRenderableItems,
} from "../../../utils/resumeRendering.js";

import {
  formatResumeMonth,
} from "../../../utils/resumeFormatting.js";

const AchievementsSection = ({
  resume,
}) => {
  const items = getRenderableItems(
    resume,
    "achievements"
  );

  if (!items.length) return null;

  return (
    <ResumeSection
      id="achievements"
      title="Achievements"
    >

      {items.map((item) => (
        <ResumeEntry
          key={item.id}

          title={item.title}

          subtitle={item.issuer}

          date={formatResumeMonth(
            item.date
          )}
        >

          <ResumeBulletList
            description={item.description}
          />

        </ResumeEntry>
      ))}

    </ResumeSection>
  );
};

export default AchievementsSection;