import { Schema } from "mongoose";

import {
  embeddedSchemaOptions,
  textField,
  urlField,
} from "../../utils/schemaUtils.js";

import {
  isValidOptionalEmail,
  isValidOptionalPhone,
} from "../../validators/schemaValidators.js";

export const personalInfoSchema =
  new Schema(
    {
      fullName: textField({
        maxLength: 100,
      }),

      jobTitle: textField(),

      email: {
        ...textField({
          maxLength: 254,
        }),

        validate: {
          validator:
            isValidOptionalEmail,

          message:
            "Invalid email address.",
        },
      },

      phone: {
        ...textField({
          maxLength: 30,
        }),

        validate: {
          validator:
            isValidOptionalPhone,

          message:
            "Invalid phone number.",
        },
      },

      location: textField(),

      githubUrl:
        urlField("github.com"),

      linkedinUrl:
        urlField("linkedin.com"),

      portfolioUrl:
        urlField(),
    },

    embeddedSchemaOptions
  );

export default personalInfoSchema;