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


export const educationSchema =
  new Schema(
    {
      id: clientIdField(),

      institution: textField({
        maxLength: 200,
      }),

      degree: textField(),

      fieldOfStudy: textField(),

      location: textField(),

      startDate: monthField(),

      endDate: monthField(),

      isCurrent: {
        type: Boolean,

        default: false,
      },

      grade: textField({
        maxLength: 30,
      }),

      gradeType: textField({
        maxLength: 30,
      }),

      description:
        descriptionField(),
    },

    embeddedSchemaOptions
  );


educationSchema.pre(
  "validate",

  function () {
    if (
      this.isCurrent &&
      this.endDate
    ) {
      this.invalidate(
        "endDate",

        "Current education must not contain an end date."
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

        "End date cannot be before start date."
      );
    }
  }
);

export default educationSchema;