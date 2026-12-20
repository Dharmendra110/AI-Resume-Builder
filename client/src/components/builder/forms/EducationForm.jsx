import { memo } from "react";
import { GraduationCap } from "lucide-react";

import Input from "../../common/Input.jsx";
import Select from "../../common/Select.jsx";
import AIDescriptionField from "../fields/AIDescriptionField.jsx";
import FormGrid from "../fields/FormGrid.jsx";
import DateRangeField from "../fields/DateRangeField.jsx";
import RepeatableSection from "../fields/RepeatableSection.jsx";

import { GRADE_OPTIONS, FORM_LIMITS } from "../../../constants/formOptions.js";

import { validateGrade } from "../../../utils/formValidation.js";

import useFormValidation from "../../../hooks/useFormValidation.js";

const rules = {
  institution: {
    required: true,
    maxLength: 150,
  },

  degree: {
    required: true,
    maxLength: 100,
  },

  fieldOfStudy: {
    maxLength: 100,
  },

  location: {
    maxLength: 100,
  },
};

const EducationFields = ({ item, onUpdate }) => {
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
        {...bindField("institution")}
        label="School / College / University"
        placeholder="Enter institution name"
      />

      <FormGrid>
        <Input
          {...bindField("degree")}
          label="Degree / Qualification"
          placeholder="B.Tech, BCA, 12th..."
        />

        <Input
          {...bindField("fieldOfStudy")}
          label="Field of Study"
          placeholder="Computer Science"
        />
      </FormGrid>

      <Input
        {...bindField("location")}
        label="Institution Location"
        placeholder="City, State"
      />

      <DateRangeField
        startDate={item.startDate}
        endDate={item.endDate}
        isCurrent={item.isCurrent}
        showCurrent
        currentLabel="I am currently studying here"
        onChange={onUpdate}
      />

      <FormGrid>
        <Select
          label="Grade Type"
          options={GRADE_OPTIONS}
          value={item.gradeType === "%" ? "percentage" : item.gradeType}
          onChange={(event) =>
            onUpdate({
              gradeType: event.target.value,
              grade: "",
            })
          }
        />

        <Input
          label="Grade / Score"
          value={item.grade}
          maxLength={20}
          disabled={!item.gradeType}
          placeholder="e.g. 7.56"
          error={validateGrade(
            item.grade,
            item.gradeType === "%" ? "percentage" : item.gradeType,
          )}
          onChange={(event) =>
            onUpdate({
              grade: event.target.value,
            })
          }
        />
      </FormGrid>

      <AIDescriptionField
        section="education"
        label="Additional Details"
        value={item.description}
        rows={3}
        maxLength={FORM_LIMITS.descriptionLength}
        placeholder="Relevant coursework, academic achievements or activities..."
        helperText="Describe your academic achievements, relevant coursework and activities."
        onChange={(value) =>
          onUpdate({
            description: value,
          })
        }
      />
    </>
  );
};

const EducationForm = () => {
  return (
    <RepeatableSection
      section="education"
      itemLabel="Education"
      emptyTitle="No education added"
      emptyDescription="Add your academic qualifications and educational background."
      emptyIcon={<GraduationCap size={28} />}
      getSubtitle={(item) => item.institution || item.degree}
      renderItem={(item, onUpdate) => (
        <EducationFields item={item} onUpdate={onUpdate} />
      )}
    />
  );
};

export default memo(EducationForm);
