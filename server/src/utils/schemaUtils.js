import {
  randomUUID,
} from "node:crypto";

import {
  DATABASE_LIMITS,
} from "../constants/database.js";

import {
  isValidUUID,
  isValidMonth,
  isValidHttpUrl,
  isValidDomainUrl,
  hasUniqueItemIds,
} from "../validators/schemaValidators.js";


export const embeddedSchemaOptions = {
  _id: false,

  id: false,

  strict: "throw",
};


export function clientIdField() {
  return {
    type: String,

    required: true,

    default: () => randomUUID(),

    validate: {
      validator: isValidUUID,

      message:
        "Invalid client UUID.",
    },
  };
}


export function textField({
  maxLength = DATABASE_LIMITS.shortText,

  required = false,

  defaultValue = "",
} = {}) {
  return {
    type: String,

    trim: true,

    required,

    maxlength: maxLength,

    default: defaultValue,
  };
}


export function descriptionField() {
  return textField({
    maxLength:
      DATABASE_LIMITS.description,
  });
}


export function monthField() {
  return {
    type: String,

    default: "",

    trim: true,

    validate: {
      validator: isValidMonth,

      message:
        "Date must use YYYY-MM format.",
    },
  };
}


export function urlField(domain) {
  return {
    type: String,

    trim: true,

    default: "",

    maxlength:
      DATABASE_LIMITS.url,

    validate: {
      validator: (value) =>
        domain
          ? isValidDomainUrl(
              value,
              domain
            )
          : isValidHttpUrl(value),

      message:
        "Invalid or unsupported URL.",
    },
  };
}


export function uniqueStringArrayField(
  maxItems,
  maxLength = 100
) {
  return {
    type: [
      {
        type: String,

        trim: true,

        minlength: 1,

        maxlength: maxLength,
      },
    ],

    default: () => [],

    validate: [
      {
        validator: (values) =>
          values.length <= maxItems,

        message:
          `Maximum ${maxItems} values are allowed.`,
      },

      {
        validator: (values) => {
          const normalized =
            values.map(
              (value) =>
                value.toLowerCase()
            );

          return (
            new Set(normalized).size ===
            values.length
          );
        },

        message:
          "Duplicate values are not allowed.",
      },
    ],
  };
}


export function documentArrayField(
  schema,
  maxItems
) {
  return {
    type: [schema],

    default: () => [],

    validate: [
      {
        validator: (items) =>
          items.length <= maxItems,

        message:
          `Maximum ${maxItems} records are allowed.`,
      },

      {
        validator:
          hasUniqueItemIds,

        message:
          "Duplicate record IDs are not allowed.",
      },
    ],
  };
}