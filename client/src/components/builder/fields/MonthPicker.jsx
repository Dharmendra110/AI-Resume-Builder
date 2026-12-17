import Input from "../../common/Input.jsx";

import {
  validateMonth,
} from "../../../utils/formValidation.js";

const MonthPicker = ({
  label,
  value = "",
  onChange,
  error,
  min,
  max,
  disabled = false,
  required = false,
  ...props
}) => {
  const monthError = validateMonth(value);

  return (
    <Input
      {...props}
      label={label}
      type="month"
      value={value}
      min={min}
      max={max}
      disabled={disabled}
      required={required}
      error={error || monthError}
      onChange={(event) =>
        onChange(event.target.value)
      }
      className="min-w-0"
    />
  );
};

export default MonthPicker;