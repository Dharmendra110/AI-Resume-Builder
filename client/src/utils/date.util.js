import {
  normalizeMonth,
} from "./resumeUtils.js";

// Convert YYYY-MM into local Date object
export const monthToDate = (value) => {
  const normalized = normalizeMonth(value);

  if (!normalized) {
    return null;
  }

  const [year, month] = normalized
    .split("-")
    .map(Number);

  const date = new Date(0);

  date.setFullYear(year, month - 1, 1);

  date.setHours(0, 0, 0, 0);

  return date;
};

// Convert Date object into YYYY-MM
export const dateToMonth = (date) => {
  return normalizeMonth(date);
};

// React Datepicker configuration
export const getDatePickerProps = (
  dateValue,
  onChangeHandler
) => {
  return {
    selected: monthToDate(dateValue),

    onChange: (date) => {
      onChangeHandler(
        dateToMonth(date)
      );
    },

    dateFormat: "MM/yyyy",

    showMonthYearPicker: true,
  };
};

// Display readable date
export const formatDateForDisplay = (
  dateValue
) => {
  const date = monthToDate(dateValue);

  if (!date) {
    return "";
  }

  return date.toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  });
};

// Display date range
export const formatDateRange = (
  startDate,
  endDate,
  isCurrent = false
) => {
  const start =
    formatDateForDisplay(startDate);

  const end = isCurrent
    ? "Present"
    : formatDateForDisplay(endDate);

  return [start, end]
    .filter(Boolean)
    .join(" – ");
};