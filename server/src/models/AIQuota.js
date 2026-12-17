import mongoose from "mongoose";

const { Schema, model } = mongoose;

const aiQuotaSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,

      ref: "User",

      required: true,
    },

    day: {
      type: String,

      required: true,

      match:
        /^\d{4}-\d{2}-\d{2}$/,
    },

    used: {
      type: Number,

      default: 0,

      min: 0,

      required: true,
    },

    expiresAt: {
      type: Date,

      required: true,
    },
  },

  {
    timestamps: true,

    strict: "throw",
  }
);

aiQuotaSchema.index(
  {
    userId: 1,

    day: 1,
  },

  {
    unique: true,

    name: "unique_user_ai_day",
  }
);

aiQuotaSchema.index(
  { expiresAt: 1 },

  {
    expireAfterSeconds: 0,

    name: "expire_ai_quota",
  }
);

const AIQuota =
  mongoose.models.AIQuota ||
  model("AIQuota", aiQuotaSchema);

export default AIQuota;