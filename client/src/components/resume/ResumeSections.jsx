import PersonalInfoSection from "./sections/PersonalInfoSection.jsx";
import SummarySection from "./sections/SummarySection.jsx";
import EducationSection from "./sections/EducationSection.jsx";
import ExperienceSection from "./sections/ExperienceSection.jsx";
import ProjectsSection from "./sections/ProjectsSection.jsx";
import SkillsSection from "./sections/SkillsSection.jsx";
import CertificationsSection from "./sections/CertificationsSection.jsx";
import AchievementsSection from "./sections/AchievementsSection.jsx";
import LanguagesSection from "./sections/LanguagesSection.jsx";

import {
  getVisibleSectionIds,
} from "../../utils/resumeRendering.js";

const SECTION_REGISTRY = {
  personalInfo: PersonalInfoSection,
  summary: SummarySection,
  education: EducationSection,
  experience: ExperienceSection,
  projects: ProjectsSection,
  skills: SkillsSection,
  certifications: CertificationsSection,
  achievements: AchievementsSection,
  languages: LanguagesSection,
};

const ResumeSections = ({
  resume,
  sectionIds,
  showLinkAddresses = true,
}) => {
  const visibleIds =
    getVisibleSectionIds(resume);

  const ids = sectionIds
    ? sectionIds.filter(
        (id) => visibleIds.includes(id)
      )
    : visibleIds;

  return (
    <>
      {ids.map((id) => {
        const Component =
          SECTION_REGISTRY[id];

        if (!Component) return null;

        return (
          <Component
            key={id}
            resume={resume}
            showLinkAddresses={
              showLinkAddresses
            }
          />
        );
      })}
    </>
  );
};

export default ResumeSections;