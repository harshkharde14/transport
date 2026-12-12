const mongoose = require("mongoose");

// 1. Child Schema
const childSchema = new mongoose.Schema(
  {
    full_name: {
      type: String,
      required: true,
      trim: true,
    },

    date_of_birth: {
      type: Date,
      required: true,
    },

    gender: {
      type: String,
      enum: ["male", "female", "other"],
      trim: true,
    },
  },
  { _id: false },
);

// 2. Admission Details Schema
const admissionSchema = new mongoose.Schema(
  {
    academic_year_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AcademicYear",
      required: true,
    },

    requested_class_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Class",
      required: true,
    },

    requested_shift_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Shift",
      required: true,
    },

    child: {
      type: childSchema,
      required: true,
    },

    relationship_to_child: {
      type: String,
      enum: ["mother", "father"],
      required: true,
      trim: true,
    },

    transport_interest: {
      type: Boolean,
      default: false,
    },
  },
  { _id: false },
);

// 3. Main Admission Application Schema
const admissionApplicationSchema = new mongoose.Schema(
  {
    // School Reference
    school_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "School",
      required: true,
    },

    // Parent Reference
    parent_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Parent",
      required: true,
    },

    // Application Number
    application_no: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
    },

    // Admission Information
    admission: {
      type: admissionSchema,
      required: true,
    },

    // Application Status
    status: {
      type: String,
      enum: ["pending", "under_review", "approved", "rejected"],
      default: "pending",
      required: true,
    },

    // Application Review
    reviewed_by: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    reviewed_at: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

// 4. Unique Application Number Within School
admissionApplicationSchema.index(
  {
    school_id: 1,
    application_no: 1,
  },
  {
    unique: true,
  },
);

// 5. Prevent Multiple Applications for Same Parent,
// Child and Academic Year (if that is your business rule)
admissionApplicationSchema.index({
  school_id: 1,
  parent_id: 1,
  "admission.academic_year_id": 1,
  "admission.child.full_name": 1,
  "admission.child.date_of_birth": 1,
});

const AdmissionApplication = mongoose.model(
  "AdmissionApplication",
  admissionApplicationSchema,
);

module.exports = AdmissionApplication;
