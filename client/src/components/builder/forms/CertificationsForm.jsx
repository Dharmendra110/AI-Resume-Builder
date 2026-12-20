import { memo } from "react";
import { Award } from "lucide-react";

import Input from "../../common/Input.jsx";

import FormGrid from "../fields/FormGrid.jsx";
import MonthPicker from "../fields/MonthPicker.jsx";
import RepeatableSection from "../fields/RepeatableSection.jsx";

import useFormValidation from "../../../hooks/useFormValidation.js";

import { validateDateRange } from "../../../utils/formValidation.js";

import { FORM_LIMITS } from "../../../constants/formOptions.js";

const rules = {
  name: {
    required: true,
    maxLength: 150,
  },

  issuer: {
    required: true,
    maxLength: 150,
  },

  credentialId: {
    maxLength: 150,
  },

  credentialUrl: {
    type: "url",
    maxLength: FORM_LIMITS.urlLength,
  },
};

const CertificationFields = ({ item, onUpdate }) => {
  const { touch, getError } = useFormValidation(item, rules);

  const dateErrors = validateDateRange(item.issueDate, item.expiryDate);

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
        {...bindField("name")}
        label="Certification Name"
        placeholder="MERN Stack Development"
      />

      <Input
        {...bindField("issuer")}
        label="Issuing Organization"
        placeholder="Enter organization name"
      />

      <FormGrid>
        <MonthPicker
          label="Issue Date"
          value={item.issueDate}
          error={dateErrors.startDate}
          onChange={(issueDate) =>
            onUpdate({
              issueDate,
            })
          }
        />

        <MonthPicker
          label="Expiry Date"
          value={item.expiryDate}
          min={item.issueDate || undefined}
          error={dateErrors.endDate}
          helperText="Leave blank if it does not expire."
          onChange={(expiryDate) =>
            onUpdate({
              expiryDate,
            })
          }
        />
      </FormGrid>

      <Input
        {...bindField("credentialId")}
        label="Credential ID"
        placeholder="Optional credential ID"
      />

      <Input
        {...bindField("credentialUrl")}
        label="Credential URL"
        inputMode="url"
        placeholder="https://example.com/certificate"
      />
    </>
  );
};

const CertificationsForm = () => {
  return (
    <RepeatableSection
      section="certifications"
      itemLabel="Certification"
      emptyTitle="No certifications added"
      emptyDescription="Add certifications, professional training and relevant course credentials."
      emptyIcon={<Award size={28} />}
      getSubtitle={(item) => item.name}
      renderItem={(item, onUpdate) => (
        <CertificationFields item={item} onUpdate={onUpdate} />
      )}
    />
  );
};

export default memo(CertificationsForm);
