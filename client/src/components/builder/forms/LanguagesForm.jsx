import {
  Languages,
} from "lucide-react";

import Input from "../../common/Input.jsx";
import Select from "../../common/Select.jsx";

import FormGrid from "../fields/FormGrid.jsx";
import RepeatableSection from "../fields/RepeatableSection.jsx";

import useFormValidation from "../../../hooks/useFormValidation.js";

import {
  LANGUAGE_PROFICIENCY,
} from "../../../constants/formOptions.js";

const rules = {
  name: {
    required: true,
    maxLength: 60,
  },

  proficiency: {
    required: true,
  },
};

const LanguageFields = ({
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
    <FormGrid>

      <Input
        {...bindField("name")}
        label="Language"
        placeholder="English"
      />

      <Select
        {...bindField("proficiency")}
        label="Proficiency"
        options={LANGUAGE_PROFICIENCY}
        value={
          item.proficiency
            ?.toLowerCase() ?? ""
        }
      />

    </FormGrid>
  );
};

const LanguagesForm = () => {
  return (
    <RepeatableSection
      section="languages"
      itemLabel="Language"
      emptyTitle="No languages added"
      emptyDescription="Mention the languages you know and your proficiency level."
      emptyIcon={<Languages size={28} />}
      getSubtitle={(item) => item.name}
      renderItem={(item, onUpdate) => (
        <LanguageFields
          item={item}
          onUpdate={onUpdate}
        />
      )}
    />
  );
};

export default LanguagesForm;