import ResumeDocument from "./ResumeDocument.jsx";

import {
  resolveResumeTemplate,
} from "./templateRegistry.js";

import {
  getVisibleSectionIds,
} from "../../utils/resumeRendering.js";

import "../../styles/resume.css";
import "../../styles/templates.css";

const ResumeRenderer = ({
  resume,
  templateId,
}) => {
  if (!resume) return null;

  const template = resolveResumeTemplate(
    templateId ?? resume.template
  );

  const Template = template.component;

  const visibleSections =
    getVisibleSectionIds(resume);

  return (
    <ResumeDocument
      resume={resume}
      variant={template.variant}
    >
      {visibleSections.length > 0 && (
        <Template resume={resume} />
      )}
    </ResumeDocument>
  );
};

export default ResumeRenderer;