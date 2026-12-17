import { Schema } from "mongoose";

import {
  embeddedSchemaOptions,
  clientIdField,
  textField,
  monthField,
  descriptionField,
} from "../../utils/schemaUtils.js";

import {
  isValidDateRange,
} from "../../validators/schemaValidators.js";


export const experienceSchema =
  new Schema(
    {
      id: clientIdField(),

      company: textField({
        maxLength: 200,
      }),

      jobTitle: textField(),

      employmentType: textField({
        maxLength: 50,
      }),

      location: textField(),

      startDate: monthField(),

      endDate: monthField(),

      isCurrent: {
        type: Boolean,

        default: false,
      },

      description:
        descriptionField(),
    },

    embeddedSchemaOptions
  );


experienceSchema.pre(
  "validate",

  function () {
    if (
      this.isCurrent &&
      this.endDate
    ) {
      this.invalidate(
        "endDate",

        "Current employment must not contain an end date."
      );
    }

    if (
      !isValidDateRange(
        this.startDate,
        this.endDate
      )
    ) {
      this.invalidate(
        "endDate",

        "Employment end date cannot be before start date."
      );
    }
  }
);

export default experienceSchema;