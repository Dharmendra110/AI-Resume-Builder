import { Schema } from "mongoose";

import {
  FONT_FAMILIES,
  CUSTOMIZATION_LIMITS,
  DEFAULT_CUSTOMIZATION,
} from "../../constants/resume.js";

import {
  embeddedSchemaOptions,
} from "../../utils/schemaUtils.js";

import {
  isValidHexColor,
} from "../../validators/schemaValidators.js";


function numericSettingField(key) {
  const limits =
    CUSTOMIZATION_LIMITS[key];

  return {
    type: Number,

    required: true,

    default:
      DEFAULT_CUSTOMIZATION[key],

    min: limits.min,

    max: limits.max,

    validate: {
      validator: (value) => {
        const steps =
          (value - limits.min) /
          limits.step;

        return Math.abs(
          steps - Math.round(steps)
        ) < 0.000001;
      },

      message:
        `Invalid ${key} increment.`,
    },
  };
}


export const customizationSchema =
  new Schema(
    {
      fontFamily: {
        type: String,

        enum: FONT_FAMILIES,

        default:
          DEFAULT_CUSTOMIZATION.fontFamily,

        required: true,
      },

      fontSize:
        numericSettingField(
          "fontSize"
        ),

      accentColor: {
        type: String,

        lowercase: true,

        required: true,

        default:
          DEFAULT_CUSTOMIZATION.accentColor,

        validate: {
          validator:
            isValidHexColor,

          message:
            "Accent color must be a valid hexadecimal color.",
        },
      },

      lineHeight:
        numericSettingField(
          "lineHeight"
        ),

      sectionSpacing:
        numericSettingField(
          "sectionSpacing"
        ),

      pageMargin:
        numericSettingField(
          "pageMargin"
        ),

      pageSize: {
        type: String,

        enum: ["A4"],

        default: "A4",

        required: true,
      },
    },

    embeddedSchemaOptions
  );

export default customizationSchema;