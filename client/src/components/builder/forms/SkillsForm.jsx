import useResume from "../../../hooks/useResume.js";

import SkillInput from "../fields/SkillInput.jsx";

import {
  SKILL_CATEGORIES,
  FORM_LIMITS,
} from "../../../constants/formOptions.js";

const SkillsForm = () => {
  const {
    resume,
    updateSkills,
  } = useResume();

  return (
    <div className="space-y-5">

      {SKILL_CATEGORIES.map((category) => (
        <section
          key={category.id}
          className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
        >

          <p className="mb-4 text-xs leading-relaxed text-slate-500">
            {category.description}
          </p>

          <SkillInput
            label={category.label}
            value={
              resume.skills[category.id] ?? []
            }
            maxItems={FORM_LIMITS.skillsPerCategory}
            suggestions={category.suggestions}
            placeholder={category.placeholder}
            helperText="Press Enter or comma to add a skill."
            onChange={(values) =>
              updateSkills(
                category.id,
                values
              )
            }
          />

        </section>
      ))}

      <div className="rounded-xl border border-indigo-100 bg-indigo-50 p-4">

        <h3 className="text-sm font-semibold text-indigo-800">
          Skills Tip
        </h3>

        <p className="mt-2 text-xs leading-relaxed text-indigo-700">
          Focus on skills relevant to the job
          you are applying for. Include only
          skills you can confidently demonstrate.
        </p>

      </div>

    </div>
  );
};

export default SkillsForm;