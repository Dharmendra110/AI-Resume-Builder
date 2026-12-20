import { memo } from "react";
import { BriefcaseBusiness } from "lucide-react";

import Input from "../../common/Input.jsx";
import Select from "../../common/Select.jsx";

import FormGrid from "../fields/FormGrid.jsx";
import DateRangeField from "../fields/DateRangeField.jsx";
import RepeatableSection from "../fields/RepeatableSection.jsx";
import AIDescriptionField from "../fields/AIDescriptionField.jsx";

import {
  EMPLOYMENT_OPTIONS,
  FORM_LIMITS,
} from "../../../constants/formOptions.js";

import useFormValidation from "../../../hooks/useFormValidation.js";

const rules = {
  company: {
    required: true,
    maxLength: 150,
  },

  jobTitle: {
    required: true,
    maxLength: 100,
  },

  location: {
    maxLength: 100,
  },
};

const ExperienceFields = ({ item, onUpdate }) => {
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
        {...bindField("company")}
        label="Company Name"
        placeholder="Enter company name"
      />

      <Input
        {...bindField("jobTitle")}
        label="Job Title"
        placeholder="Software Developer Intern"
      />

      <FormGrid>
        <Select
          label="Employment Type"
          options={EMPLOYMENT_OPTIONS}
          value={item.employmentType}
          onChange={(event) =>
            onUpdate({
              employmentType: event.target.value,
            })
          }
        />

        <Input
          {...bindField("location")}
          label="Location"
          placeholder="Hyderabad / Remote"
        />
      </FormGrid>

      <DateRangeField
        startDate={item.startDate}
        endDate={item.endDate}
        isCurrent={item.isCurrent}
        showCurrent
        currentLabel="I currently work here"
        onChange={onUpdate}
      />

      <AIDescriptionField
        section="experience"
        label="Responsibilities & Achievements"
        value={item.description}
        onChange={(value) =>
          onUpdate({
            description: value,
          })
        }
        maxLength={FORM_LIMITS.descriptionLength}
        placeholder="Describe your responsibilities, contributions and achievements..."
        helperText="Write each responsibility or achievement on a new line."
      />
    </>
  );
};

const ExperienceForm = () => {
  return (
    <RepeatableSection
      section="experience"
      itemLabel="Experience"
      emptyTitle="No work experience added"
      emptyDescription="Add employment, internships, freelance work or relevant professional experience."
      emptyIcon={<BriefcaseBusiness size={28} />}
      getSubtitle={(item) =>
        [item.jobTitle, item.company].filter(Boolean).join(" at ")
      }
      renderItem={(item, onUpdate) => (
        <ExperienceFields item={item} onUpdate={onUpdate} />
      )}
    />
  );
};

export default memo(ExperienceForm);
