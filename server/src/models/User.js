import mongoose from "mongoose";

import {
  USER_ROLES,
  USER_ROLE_VALUES,
  DATABASE_LIMITS,
} from "../constants/database.js";

import {
  isValidEmail,
} from "../validators/schemaValidators.js";

import {
  comparePassword,
} from "../utils/password.js";

import {
  urlField,
} from "../utils/schemaUtils.js";

const { Schema, model } =
  mongoose;


const userSchema = new Schema(
  {
    name: {
      type: String,

      required: [
        true,
        "Name is required.",
      ],

      trim: true,

      minlength: 2,

      maxlength:
        DATABASE_LIMITS.userName,
    },

    email: {
      type: String,

      required: [
        true,
        "Email is required.",
      ],

      trim: true,

      lowercase: true,

      maxlength:
        DATABASE_LIMITS.email,

      validate: {
        validator: isValidEmail,

        message:
          "Enter a valid email address.",
      },
    },

    password: {
      type: String,

      required: true,

      select: false,

      validate: {
        validator: (value) =>
          /^\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}$/
            .test(value),

        message:
          "Password must be a bcrypt hash.",
      },
    },

    role: {
      type: String,

      enum: USER_ROLE_VALUES,

      default: USER_ROLES.USER,
    },

    avatarUrl: urlField(),

    isActive: {
      type: Boolean,

      default: true,
    },

    isEmailVerified: {
      type: Boolean,

      default: false,
    },

    lastLoginAt: {
      type: Date,

      default: null,
    },

    passwordChangedAt: {
      type: Date,

      default: null,
    },
  },

  {
    timestamps: true,

    strict: "throw",

    optimisticConcurrency: true,

    toJSON: {
      virtuals: true,

      transform(doc, ret) {
        ret.id = String(ret._id);

        delete ret._id;

        delete ret.password;

        delete ret.__v;

        delete ret.passwordChangedAt;

        return ret;
      },
    },
  }
);


// ====================================
// INDEXES
// ====================================

userSchema.index(
  {
    email: 1,
  },

  {
    unique: true,

    name: "unique_user_email",
  }
);


// ====================================
// VIRTUALS
// ====================================

userSchema.virtual("initials")
  .get(function () {
    return this.name
      ?.trim()
      .split(/\s+/)
      .slice(0, 2)
      .map(
        (word) =>
          word.charAt(0).toUpperCase()
      )
      .join("") ?? "";
  });

userSchema.virtual("resumes", {
  ref: "Resume",

  localField: "_id",

  foreignField: "userId",

  justOne: false,
});

userSchema.virtual("resumeCount", {
  ref: "Resume",

  localField: "_id",

  foreignField: "userId",

  count: true,
});


// ====================================
// INSTANCE METHODS
// ====================================

userSchema.methods.comparePassword =
  async function (candidatePassword) {
    if (!this.password) {
      throw new Error(
        "Password hash was not selected."
      );
    }

    return comparePassword(
      candidatePassword,
      this.password
    );
  };


const User =
  mongoose.models.User ||
  model("User", userSchema);

export default User;