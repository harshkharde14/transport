const mongoose = require("mongoose");

const academicYearSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    starts_on: {
      type: Date,
      required: true,
    },

    ends_on: {
      type: Date,
      required: true,
    },

    is_current: {
      type: Boolean,
      default: false,
    },

    status: {
      type: String,
      enum: ["planned", "active", "closed"],
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("AcademicYear", academicYearSchema);
