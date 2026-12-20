import { memo } from "react";
import { FolderCode, Github, Globe } from "lucide-react";

import Input from "../../common/Input.jsx";

import FormGrid from "../fields/FormGrid.jsx";
import DateRangeField from "../fields/DateRangeField.jsx";
import SkillInput from "../fields/SkillInput.jsx";
import RepeatableSection from "../fields/RepeatableSection.jsx";
import AIDescriptionField from "../fields/AIDescriptionField.jsx";

import { FORM_LIMITS } from "../../../constants/formOptions.js";

import useFormValidation from "../../../hooks/useFormValidation.js";

const rules = {
  title: {
    required: true,
    maxLength: 150,
  },

  githubUrl: {
    type: "url",
    domain: "github.com",
    maxLength: FORM_LIMITS.urlLength,
  },

  liveUrl: {
    type: "url",
    maxLength: FORM_LIMITS.urlLength,
  },
};

const technologySuggestions = [
  "React",
  "Node.js",
  "Express.js",
  "MongoDB",
  "JavaScript",
  "TypeScript",
  "Tailwind CSS",
  "Redux Toolkit",
  "REST API",
  "Docker",
];

const ProjectFields = ({ item, onUpdate }) => {
  const { touch, getError } = useFormValidation(item, rules);

  const bindField = (name) => ({
    value: item[name] ?? "",

    required: rules[name]?.required ?? false,

    maxLength: rules[name]?.maxLength,

    error: getError(name),

    onBlur: () => touch(name),

    onChange: (event) =>
      onUpdate({
        [name]: event.target.value,
      }),
  });

  return (
    <>
      <Input
        {...bindField("title")}
        label="Project Title"
        placeholder="AI Resume Builder"
      />

      <SkillInput
        label="Technologies Used"
        value={item.technologies}
        maxItems={FORM_LIMITS.technologiesPerProject}
        suggestions={technologySuggestions}
        placeholder="e.g. React, MongoDB"
        helperText="Press Enter or comma to add a technology."
        onChange={(technologies) =>
          onUpdate({
            technologies,
          })
        }
      />

      <FormGrid columns={1}>
        <Input
          {...bindField("githubUrl")}
          label="GitHub Repository"
          inputMode="url"
          placeholder="https://github.com/username/project"
          leftIcon={<Github size={16} />}
        />

        <Input
          {...bindField("liveUrl")}
          label="Live Project URL"
          inputMode="url"
          placeholder="https://project.vercel.app"
          leftIcon={<Globe size={16} />}
        />
      </FormGrid>

      <DateRangeField
        startDate={item.startDate}
        endDate={item.endDate}
        onChange={onUpdate}
      />

      <AIDescriptionField
        section="projects"
        label="Project Description"
        value={item.description}
        maxLength={FORM_LIMITS.descriptionLength}
        placeholder="Describe what you built, features implemented and the problem your project solves..."
        helperText="Mention your actual contributions. Use a new line for each point."
        onChange={(description) =>
          onUpdate({
            description,
          })
        }
      />
    </>
  );
};

const ProjectsForm = () => {
  return (
    <RepeatableSection
      section="projects"
      itemLabel="Project"
      emptyTitle="No projects added"
      emptyDescription="Showcase academic, personal and professional projects relevant to your target role."
      emptyIcon={<FolderCode size={28} />}
      getSubtitle={(item) => item.title}
      renderItem={(item, onUpdate) => (
        <ProjectFields item={item} onUpdate={onUpdate} />
      )}
    />
  );
};

export default memo(ProjectsForm);
