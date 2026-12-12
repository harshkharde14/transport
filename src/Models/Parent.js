const mongoose = require("mongoose");

// =====================================
// 1. Address Schema
// =====================================
const addressSchema = new mongoose.Schema(
  {
    line1: {
      type: String,
      trim: true,
    },
    city: {
      type: String,
      trim: true,
    },
    state: {
      type: String,
      trim: true,
    },
    postal_code: {
      type: String,
      trim: true,
    },
    country: {
      type: String,
      default: "IN",
    },
  },
  { _id: false },
);

// =====================================
// 2. Guardian Schema
// Common for Mother and Father
// =====================================
const guardianSchema = new mongoose.Schema(
  {
    // Connect with User collection
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    // Guardian full name
    full_name: {
      type: String,
      required: true,
      trim: true,
    },

    // Guardian mobile number
    phone: {
      type: String,
      required: true,
      trim: true,
    },

    // Guardian address
    address: {
      type: addressSchema,
      required: true,
    },
  },
  { _id: false },
);

// =====================================
// 3. Parent Schema
// =====================================
const parentSchema = new mongoose.Schema(
  {
    // Mother details
    mother: {
      type: guardianSchema,
      required: true,
    },

    // Father details
    father: {
      type: guardianSchema,
      required: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

// =====================================
// 4. Create Parent Model
// =====================================
const Parent = mongoose.model("Parent", parentSchema);

module.exports = Parent;
