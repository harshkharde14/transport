const mongoose = require("mongoose");

const sectionSchema = new mongoose.Schema(
  {
    // Academic Year Reference
    academic_year_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AcademicYear",
      required: true,
    },

    // Class Reference
    class_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "class",
      required: true,
    },

    // Shift Reference
    shift_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Shift",
      required: true,
    },

    // Section Name: A, B, C
    name: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
    },

    // Maximum Student Capacity
    capacity: {
      type: Number,
      required: true,
      min: [1, "Capacity must be a positive integer"],
      validate: {
        validator: Number.isInteger,
        message: "Capacity must be an integer",
      },
    },

    // Section Status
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

// Section name must be unique for a particular
// Academic Year + Class + Shift
sectionSchema.index(
  {
    academic_year_id: 1,
    class_id: 1,
    shift_id: 1,
    name: 1,
  },
  { unique: true },
);

module.exports = mongoose.model("Section", sectionSchema);
