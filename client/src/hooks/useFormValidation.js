import { useCallback, useState } from "react";
import { validateField } from "../utils/formValidation.js";

export default function useFormValidation(values, rules) {
  const [touched, setTouched] = useState({});
  const touch = useCallback((name) => {
    setTouched((previous) =>
      previous[name] ? previous : { ...previous, [name]: true },
    );
  }, []);

  const getError = useCallback(
    (name) => {
      if (!touched[name]) return "";
      return validateField(values[name], rules[name]);
    },
    [touched, values, rules],
  );

  const validateAll = useCallback(() => {
    const errors = {};
    const names = Object.keys(rules);
    for (const name of names) {
      const error = validateField(values[name], rules[name]);
      if (error) errors[name] = error;
    }
    setTouched((previous) =>
      names.every((name) => previous[name])
        ? previous
        : {
            ...previous,
            ...Object.fromEntries(names.map((name) => [name, true])),
          },
    );
    return { valid: Object.keys(errors).length === 0, errors };
  }, [values, rules]);
  return { touched, touch, getError, validateAll };
}
