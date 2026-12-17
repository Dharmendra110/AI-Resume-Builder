import ResumeSection from "../common/ResumeSection.jsx";
import ResumeEntry from "../common/ResumeEntry.jsx";
import ResumeBulletList from "../common/ResumeBulletList.jsx";

import {
  getRenderableItems,
} from "../../../utils/resumeRendering.js";

import {
  joinText,
  formatResumeDateRange,
  formatResumeGrade,
} from "../../../utils/resumeFormatting.js";

const EducationSection = ({
  resume,
}) => {
  const items = getRenderableItems(
    resume,
    "education"
  );

  if (!items.length) return null;

  return (
    <ResumeSection
      id="education"
      title="Education"
    >

      {items.map((item) => (
        <ResumeEntry
          key={item.id}

          title={
            joinText(
              [
                item.degree,
                item.fieldOfStudy,
              ],
              " — "
            )
          }

          subtitle={item.institution}

          date={formatResumeDateRange(
            item.startDate,
            item.endDate,
            item.isCurrent
          )}

          meta={joinText([
            item.location,

            formatResumeGrade(
              item.grade,
              item.gradeType
            ),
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

export default EducationSection;