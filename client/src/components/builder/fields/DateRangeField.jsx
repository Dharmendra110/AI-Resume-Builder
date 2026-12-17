import Checkbox from "../../common/Checkbox.jsx";

import FormGrid from "./FormGrid.jsx";
import MonthPicker from "./MonthPicker.jsx";

import {
  validateDateRange,
} from "../../../utils/formValidation.js";

const DateRangeField = ({
  startDate = "",
  endDate = "",
  isCurrent = false,
  onChange,
  showCurrent = false,
  currentLabel = "I currently work here",
}) => {
  const errors = validateDateRange(
    startDate,
    endDate,
    isCurrent
  );

  const handleCurrentChange = (event) => {
    const checked = event.target.checked;

    onChange({
      isCurrent: checked,

      ...(checked && {
        endDate: "",
      }),
    });
  };

  return (
    <div className="space-y-4">

      <FormGrid>

        <MonthPicker
          label="Start Date"
          value={startDate}
          error={errors.startDate}
          onChange={(value) =>
            onChange({
              startDate: value,
            })
          }
        />

        <MonthPicker
          label="End Date"
          value={
            isCurrent ? "" : endDate
          }
          disabled={isCurrent}
          min={startDate || undefined}
          error={errors.endDate}
          onChange={(value) =>
            onChange({
              endDate: value,
            })
          }
        />

      </FormGrid>

      {showCurrent && (
        <Checkbox
          label={currentLabel}
          checked={isCurrent}
          onChange={handleCurrentChange}
        />
      )}

      {isCurrent && (
        <p className="text-xs text-slate-500">
          Your resume will display
          Present as the end date.
        </p>
      )}

    </div>
  );
};

export default DateRangeField;