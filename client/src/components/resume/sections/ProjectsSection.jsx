import ResumeSection from "../common/ResumeSection.jsx";
import ResumeEntry from "../common/ResumeEntry.jsx";
import ResumeLink from "../common/ResumeLink.jsx";
import ResumeBulletList from "../common/ResumeBulletList.jsx";

import {
  getRenderableItems,
} from "../../../utils/resumeRendering.js";

import {
  formatResumeDateRange,
  formatResumeList,
  getSafeResumeUrl,
} from "../../../utils/resumeFormatting.js";

const ProjectsSection = ({
  resume,
}) => {
  const items = getRenderableItems(
    resume,
    "projects"
  );

  if (!items.length) return null;

  return (
    <ResumeSection
      id="projects"
      title="Projects"
    >

      {items.map((item) => {
        const technologies =
          formatResumeList(
            item.technologies
          );

        const githubUrl =
          getSafeResumeUrl(
            item.githubUrl,
            "github.com"
          );

        const liveUrl =
          getSafeResumeUrl(
            item.liveUrl
          );

        return (
          <ResumeEntry
            key={item.id}
            title={item.title}

            date={formatResumeDateRange(
              item.startDate,
              item.endDate
            )}
          >

            {technologies.length > 0 && (
              <p className="resume-technologies">
                <strong>Technologies: </strong>

                {technologies.join(", ")}
              </p>
            )}

            {(githubUrl || liveUrl) && (
              <div className="resume-entry-links">

                {githubUrl && (
                  <ResumeLink
                    href={githubUrl}
                    showAddress
                  />
                )}

                {liveUrl && (
                  <ResumeLink
                    href={liveUrl}
                    showAddress
                  />
                )}

              </div>
            )}

            <ResumeBulletList
              description={item.description}
            />

          </ResumeEntry>
        );
      })}

    </ResumeSection>
  );
};

export default ProjectsSection;