import { Schema } from "mongoose";

import {
  DATABASE_LIMITS,
} from "../../constants/database.js";

import {
  embeddedSchemaOptions,
  uniqueStringArrayField,
} from "../../utils/schemaUtils.js";


export const skillsSchema =
  new Schema(
    {
      technical:
        uniqueStringArrayField(
          DATABASE_LIMITS.skillsPerCategory
        ),

      soft:
        uniqueStringArrayField(
          DATABASE_LIMITS.skillsPerCategory
        ),

      tools:
        uniqueStringArrayField(
          DATABASE_LIMITS.skillsPerCategory
        ),
    },

    embeddedSchemaOptions
  );

export default skillsSchema;