export const getDatePickerProps = (dateValue, onChangeHandler) => {
  return {
    selected: dateValue ? new Date(dateValue) : null,
    onChange: (date) => onChangeHandler(date),
    dateFormat: "MM/yyyy",
    showMonthYearPicker: true,
  };
};

export const formatDateForDisplay = (dateValue) => {
  if (!dateValue) return "";
  const date = new Date(dateValue);
  if (isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-US", { month: "short", year: "numeric" });
};