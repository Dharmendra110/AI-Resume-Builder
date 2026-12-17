import { Schema } from "mongoose";

import {
  embeddedSchemaOptions,
  clientIdField,
  textField,
  monthField,
  urlField,
} from "../../utils/schemaUtils.js";

import {
  isValidDateRange,
} from "../../validators/schemaValidators.js";


export const certificationSchema =
  new Schema(
    {
      id: clientIdField(),

      name: textField({
        maxLength: 200,
      }),

      issuer: textField(),

      issueDate:
        monthField(),

      expiryDate:
        monthField(),

      credentialId:
        textField(),

      credentialUrl:
        urlField(),
    },

    embeddedSchemaOptions
  );


certificationSchema.pre(
  "validate",

  function () {
    if (
      !isValidDateRange(
        this.issueDate,
        this.expiryDate
      )
    ) {
      this.invalidate(
        "expiryDate",

        "Expiry date cannot be before issue date."
      );
    }
  }
);

export default certificationSchema;