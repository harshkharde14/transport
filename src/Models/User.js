const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    // School reference
    school_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "School",
      required: true,
    },

    // User full name
    full_name: {
      type: String,
      required: true,
      trim: true,
    },

    // Login mobile number
    phone: {
      type: String,
      required: true,
      trim: true,
    },

    // Email is optional for parents
    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: null,
    },

    // Secure password hash
    password_hash: {
      type: String,
      required: true,
      select: false,
    },

    // User roles
    roles: {
      type: [String],
      enum: [
        "school_admin",
        "admission_officer",
        "transport_admin",
        "teacher",
        "driver",
        "attendant",
        "gatekeeper",
        "parent",
      ],
      required: true,
      default: ["parent"],
      validate: {
        validator: (roles) => roles.length > 0,
        message: "At least one role is required",
      },
    },

    // Account status
    status: {
      type: String,
      enum: ["active", "blocked", "inactive"],
      default: "active",
    },

    // Last successful login
    last_login_at: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

// Mobile number must be unique within the same school
userSchema.index({ school_id: 1, phone: 1 }, { unique: true });

// Email must be unique within the same school
userSchema.index(
  { school_id: 1, email: 1 },
  {
    unique: true,
    partialFilterExpression: {
      email: { $type: "string" },
    },
  },
);

const User = mongoose.model("User", userSchema);

module.exports = User;
