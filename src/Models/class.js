const mongoose = require("mongoose");

const classSchema = new mongoose.Schema(
  {
    // School reference
    school_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "School",
      required: true,
    },

    // Class code: CLASS-1, CLASS-2
    code: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
    },

    // Display name: Class 1, Class 2
    name: {
      type: String,
      required: true,
      trim: true,
    },

    // Display order
    sort_order: {
      type: Number,
      required: true,
      min: 1,
      validate: {
        validator: Number.isInteger,
        message: "Sort order must be an integer",
      },
    },

    // Class status
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },
  },
  {
    timestamps: true,
  },
);

// Class code must be unique within each school
classSchema.index({ school_id: 1, code: 1 }, { unique: true });

module.exports = mongoose.model("class", classSchema);
