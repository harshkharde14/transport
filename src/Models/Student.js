
const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema(
  {
    // 1. Admission Number
    admission_no: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
    },

    // 2. Admission Application Reference
    admission_application_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AdmissionApplication",
      required: true,
    },

    // 3. Student Full Name
    full_name: {
      type: String,
      required: true,
      trim: true,
    },

    // 4. Date of Birth
    date_of_birth: {
      type: Date,
      required: true,
    },

    // 5. Gender (Optional)
    gender: {
      type: String,
      enum: ["male", "female", "other"],
      trim: true,
    },

    // 6. Admission Date
    admitted_on: {
      type: Date,
      required: true,
    },

    // 7. Student Status
    status: {
      type: String,
      enum: ["active", "withdrawn", "graduated"],
      default: "active",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Unique admission number within each school.
// School ID is not duplicated here; it is resolved
// through the admission application.
studentSchema.index(
  { admission_application_id: 1, admission_no: 1 },
  { unique: true }
);

const Student = mongoose.model("Student", studentSchema);

module.exports = Student;
