import {
  Trophy,
} from "lucide-react";

import Input from "../../common/Input.jsx";
import { FORM_LIMITS } from "../../../constants/formOptions.js";
import MonthPicker from "../fields/MonthPicker.jsx";
import RepeatableSection from "../fields/RepeatableSection.jsx";
import AIDescriptionField from "../fields/AIDescriptionField.jsx";

import useFormValidation from "../../../hooks/useFormValidation.js";

const rules = {
  title: {
    required: true,
    maxLength: 150,
  },

  issuer: {
    maxLength: 150,
  },
};

const AchievementFields = ({
  item,
  onUpdate,
}) => {
  const {
    touch,
    getError,
  } = useFormValidation(item, rules);

  const bindField = (name) => ({
    value: item[name] ?? "",

    required:
      rules[name]?.required ?? false,

    maxLength:
      rules[name]?.maxLength,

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
        label="Achievement / Award Title"
        placeholder="Academic Excellence Award"
      />

      <Input
        {...bindField("issuer")}
        label="Organization / Issuer"
        placeholder="Enter organization name"
      />

      <MonthPicker
        label="Achievement Date"
        value={item.date}
        onChange={(date) =>
          onUpdate({
            date,
          })
        }
      />

      <AIDescriptionField
        section="achievements"
        label="Achievement Description"
        value={item.description}
       maxLength={FORM_LIMITS.descriptionLength}
        rows={4}
        placeholder="Describe the award, accomplishment or recognition..."
        onChange={(description) =>
          onUpdate({
            description,
          })
        }
      />

    </>
  );
};

const AchievementsForm = () => {
  return (
    <RepeatableSection
      section="achievements"
      itemLabel="Achievement"
      emptyTitle="No achievements added"
      emptyDescription="Add relevant awards, competition results, academic recognition or professional accomplishments."
      emptyIcon={<Trophy size={28} />}
      getSubtitle={(item) => item.title}
      renderItem={(item, onUpdate) => (
        <AchievementFields
          item={item}
          onUpdate={onUpdate}
        />
      )}
    />
  );
};

export default AchievementsForm;