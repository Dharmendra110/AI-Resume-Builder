import { Schema } from "mongoose";

import {
  embeddedSchemaOptions,
  clientIdField,
  textField,
  monthField,
  descriptionField,
} from "../../utils/schemaUtils.js";


export const achievementSchema =
  new Schema(
    {
      id:
        clientIdField(),

      title:
        textField({
          maxLength: 200,
        }),

      issuer:
        textField(),

      date:
        monthField(),

      description:
        descriptionField(),
    },

    embeddedSchemaOptions
  );

export default achievementSchema;