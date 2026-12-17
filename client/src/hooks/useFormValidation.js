import {
  useState,
} from "react";

import {
  validateField,
} from "../utils/formValidation.js";

const useFormValidation = (
  values,
  rules
) => {
  const [touched, setTouched] =
    useState({});

  const touch = (name) => {
    setTouched((previous) => ({
      ...previous,
      [name]: true,
    }));
  };

  const getError = (name) => {
    if (!touched[name]) return "";

    return validateField(
      values[name],
      rules[name]
    );
  };

  const validateAll = () => {
    const errors = {};

    for (const name of Object.keys(rules)) {
      const error = validateField(
        values[name],
        rules[name]
      );

      if (error) {
        errors[name] = error;
      }
    }

    setTouched(
      Object.fromEntries(
        Object.keys(rules).map(
          (name) => [name, true]
        )
      )
    );

    return {
      valid: Object.keys(errors).length === 0,
      errors,
    };
  };

  return {
    touched,
    touch,
    getError,
    validateAll,
  };
};

export default useFormValidation;