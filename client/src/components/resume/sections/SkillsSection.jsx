import ResumeSection from "../common/ResumeSection.jsx";

import {
  formatResumeList,
} from "../../../utils/resumeFormatting.js";

const SKILL_GROUPS = [
  {
    id: "technical",
    label: "Technical Skills",
  },

  {
    id: "soft",
    label: "Soft Skills",
  },

  {
    id: "tools",
    label: "Tools & Platforms",
  },
];

const SkillsSection = ({
  resume,
}) => {
  const skills = resume.skills ?? {};

  const groups = SKILL_GROUPS
    .map((group) => ({
      ...group,

      values: formatResumeList(
        skills[group.id]
      ),
    }))
    .filter(
      (group) =>
        group.values.length > 0
    );

  if (!groups.length) return null;

  return (
    <ResumeSection
      id="skills"
      title="Skills"
    >

      <div className="resume-skill-groups">

        {groups.map((group) => (
          <p
            key={group.id}
            className="resume-skill-group"
          >
            <strong>
              {group.label}:{" "}
            </strong>

            {group.values.join(", ")}
          </p>
        ))}

      </div>

    </ResumeSection>
  );
};

export default SkillsSection;