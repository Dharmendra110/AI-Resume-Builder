import { Schema } from "mongoose";

import {
  DATABASE_LIMITS,
} from "../../constants/database.js";

import {
  embeddedSchemaOptions,
  clientIdField,
  textField,
  monthField,
  urlField,
  descriptionField,
  uniqueStringArrayField,
} from "../../utils/schemaUtils.js";

import {
  isValidDateRange,
} from "../../validators/schemaValidators.js";


export const projectSchema =
  new Schema(
    {
      id: clientIdField(),

      title: textField({
        maxLength: 200,
      }),

      technologies:
        uniqueStringArrayField(
          DATABASE_LIMITS.technologies
        ),

      githubUrl:
        urlField("github.com"),

      liveUrl:
        urlField(),

      startDate:
        monthField(),

      endDate:
        monthField(),

      description:
        descriptionField(),
    },

    embeddedSchemaOptions
  );


projectSchema.pre(
  "validate",

  function () {
    if (
      !isValidDateRange(
        this.startDate,
        this.endDate
      )
    ) {
      this.invalidate(
        "endDate",

        "Project end date cannot be before start date."
      );
    }
  }
);

export default projectSchema;