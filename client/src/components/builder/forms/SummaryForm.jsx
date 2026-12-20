import { memo } from "react";
import {
  useEditorField,
  useEditorCommands,
} from "../../../hooks/useEditorState.js";

import AIDescriptionField from "../fields/AIDescriptionField.jsx";

import { FORM_LIMITS } from "../../../constants/formOptions.js";

const SummaryForm = () => {
  const summary = useEditorField("summary");
  const resumeType = useEditorField("resumeType");
  const { updateSummary } = useEditorCommands();

  const isFresher = resumeType === "fresher";

  return (
    <div className="space-y-5">
      <AIDescriptionField
        section="summary"
        label="Professional Summary"
        value={summary}
        onChange={updateSummary}
        rows={8}
        maxLength={FORM_LIMITS.summaryLength}
        placeholder={
          isFresher
            ? "Describe your education, technical skills, projects and career goals..."
            : "Describe your professional experience, expertise and accomplishments..."
        }
        helperText="Keep your summary concise and relevant to your target role."
      />

      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
        <h3 className="text-sm font-semibold text-slate-800">
          What should you include?
        </h3>

        <ul className="mt-3 list-disc space-y-2 pl-5 text-xs leading-relaxed text-slate-600">
          {isFresher ? (
            <>
              <li>Your educational background and target role.</li>

              <li>Relevant technical skills and practical projects.</li>

              <li>Internship experience, if applicable.</li>
            </>
          ) : (
            <>
              <li>Relevant professional experience.</li>

              <li>Core expertise and specialization.</li>

              <li>Key contributions and verified achievements.</li>
            </>
          )}
        </ul>
      </div>
    </div>
  );
};

export default memo(SummaryForm);
