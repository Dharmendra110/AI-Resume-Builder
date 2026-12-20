import { memo, useCallback } from "react";
import { useSelector } from "react-redux";
import { selectSkillCategory } from "../../../features/builder/builderSelectors.js";
import {
  useEditorScope,
  useEditorCommands,
} from "../../../hooks/useEditorState.js";

import SkillInput from "../fields/SkillInput.jsx";

import {
  SKILL_CATEGORIES,
  FORM_LIMITS,
} from "../../../constants/formOptions.js";

const EMPTY_SKILLS = Object.freeze([]);
const SkillCategory = memo(function SkillCategory({ category }) {
  const { editorId } = useEditorScope();
  const skills = useSelector(
    (state) =>
      selectSkillCategory(state, editorId, category.id) ?? EMPTY_SKILLS,
  );
  const { updateSkills } = useEditorCommands();
  const change = useCallback(
    (values) => updateSkills(category.id, values),
    [updateSkills, category.id],
  );
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <p className="mb-4 text-xs leading-relaxed text-slate-500">
        {category.description}
      </p>
      <SkillInput
        label={category.label}
        value={skills}
        maxItems={FORM_LIMITS.skillsPerCategory}
        suggestions={category.suggestions}
        placeholder={category.placeholder}
        helperText="Press Enter or comma to add a skill."
        onChange={change}
      />
    </section>
  );
});

const SkillsForm = () => {
  return (
    <div className="space-y-5">
      {SKILL_CATEGORIES.map((category) => (
        <SkillCategory key={category.id} category={category} />
      ))}
      <div className="rounded-xl border border-indigo-100 bg-indigo-50 p-4">
        <h3 className="text-sm font-semibold text-indigo-800">Skills Tip</h3>

        <p className="mt-2 text-xs leading-relaxed text-indigo-700">
          Focus on skills relevant to the job you are applying for. Include only
          skills you can confidently demonstrate.
        </p>
      </div>
    </div>
  );
};

export default memo(SkillsForm);
