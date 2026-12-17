import { Schema } from "mongoose";

import {
  embeddedSchemaOptions,
  clientIdField,
  textField,
} from "../../utils/schemaUtils.js";


export const languageSchema =
  new Schema(
    {
      id:
        clientIdField(),

      name:
        textField({
          maxLength: 80,
        }),

      proficiency:
        textField({
          maxLength: 80,
        }),
    },

    embeddedSchemaOptions
  );

export default languageSchema;