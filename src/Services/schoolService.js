const mongoose = require("mongoose");
const School = require("../Models/School");
const AcademicYear = require("../Models/AcademicYear");

// Create School
const createSchoolService = async (data) => {
  // Required fields validation
  if (typeof data.name !== "string" || !data.name.trim()) {
    const error = new Error("School name is required and cannot be empty");
    error.statusCode = 400;
    throw error;
  }

  // Academic Year validation
  if (
    typeof data.ac_year !== "string" ||
    !/^\d{4}-\d{4}$/.test(data.ac_year.trim())
  ) {
    const error = new Error(
      "Academic year must be in YYYY-YYYY format, e.g. 2026-2027",
    );
    error.statusCode = 400;
    throw error;
  }

  // Remove extra spaces
  data.ac_year = data.ac_year.trim();

  // Split academic year into start and end year
  const [startYear, endYear] = data.ac_year.split("-").map(Number);

  // Validate consecutive years
  if (startYear < 1000 || endYear > 9999 || endYear !== startYear + 1) {
    const error = new Error(
      "Academic year must have consecutive years, e.g. 2026-2027",
    );
    error.statusCode = 400;
    throw error;
  }

  // School code validation
  if (data.code) {
    const error = new Error("School code is auto-generated");
    error.statusCode = 400;
    throw error;
  }

  // Phone number validation (+91 required)
  if (!/^\+91[0-9]{10}$/.test(data.phone || "")) {
    const error = new Error(
      "Phone number must start with +91 and contain exactly 10 digits",
    );
    error.statusCode = 400;
    throw error;
  }

  // Email validation
  if (
    typeof data.email !== "string" ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())
  ) {
    const error = new Error("Please provide a valid email address");
    error.statusCode = 400;
    throw error;
  }

  // Normalize email
  data.email = data.email.trim().toLowerCase();

  // Duplicate email validation
  const existingEmail = await School.findOne({
    email: data.email,
  });

  if (existingEmail) {
    const error = new Error("Email already exists");
    error.statusCode = 409;
    throw error;
  }

  // Address validation
  if (
    !data.address ||
    typeof data.address.line1 !== "string" ||
    !data.address.line1.trim() ||
    typeof data.address.city !== "string" ||
    !data.address.city.trim() ||
    typeof data.address.state !== "string" ||
    !data.address.state.trim() ||
    !/^\d{6}$/.test(data.address.postal_code || "")
  ) {
    const error = new Error(
      "Valid address, city, state and 6-digit postal code are required",
    );
    error.statusCode = 400;
    throw error;
  }

  // Status validation
  if (
    data.status !== undefined &&
    !["active", "inactive"].includes(data.status)
  ) {
    const error = new Error("Status must be active or inactive");
    error.statusCode = 400;
    throw error;
  }

  // Allocation version validation
  if (
    data.allocation_version !== undefined &&
    (!Number.isInteger(data.allocation_version) || data.allocation_version < 0)
  ) {
    const error = new Error(
      "Allocation version must be a non-negative integer",
    );
    error.statusCode = 400;
    throw error;
  }

  // Generate school code
  let schoolCode;

  do {
    schoolCode = `SCH${Date.now()}${Math.floor(Math.random() * 1000)}`;
  } while (await School.exists({ code: schoolCode }));

  data.code = schoolCode;

  // Create school after all validations
  return await School.create(data);
};

// Get school by Code
const getSchoolByCodeService = async (schoolCode) => {
  const school = await School.findOne({ code: schoolCode });

  if (!school) {
    const error = new Error("School not found");
    error.statusCode = 404;
    throw error;
  }

  return school;
};

// Update School By Code
const updateSchoolService = async (schoolCode, data) => {
  const allowedFields = [
    "name",
    "ac_year",
    "phone",
    "email",
    "address",
    "timezone",
    "status",
  ];

  const updateData = {};

  // Only allowed fields will be updated
  for (const field of allowedFields) {
    if (data[field] !== undefined) {
      updateData[field] = data[field];
    }
  }

  // Check whether update data is provided
  if (Object.keys(updateData).length === 0) {
    const error = new Error("Please provide fields to update");
    error.statusCode = 400;
    throw error;
  }

  // Academic Year validation during update
  if (updateData.ac_year !== undefined) {
    if (
      typeof updateData.ac_year !== "string" ||
      !/^\d{4}-\d{4}$/.test(updateData.ac_year.trim())
    ) {
      const error = new Error(
        "Academic year must be in YYYY-YYYY format, e.g. 2026-2027",
      );
      error.statusCode = 400;
      throw error;
    }

    updateData.ac_year = updateData.ac_year.trim();

    const [startYear, endYear] = updateData.ac_year.split("-").map(Number);

    if (startYear < 1000 || endYear > 9999 || endYear !== startYear + 1) {
      const error = new Error(
        "Academic year must have consecutive years, e.g. 2026-2027",
      );
      error.statusCode = 400;
      throw error;
    }
  }

  // Email validation during update
  if (updateData.email !== undefined) {
    if (
      typeof updateData.email !== "string" ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(updateData.email.trim())
    ) {
      const error = new Error("Please provide a valid email address");
      error.statusCode = 400;
      throw error;
    }

    updateData.email = updateData.email.trim().toLowerCase();

    const existingEmail = await School.findOne({
      email: updateData.email,
      code: { $ne: schoolCode },
    });

    if (existingEmail) {
      const error = new Error("Email already exists");
      error.statusCode = 409;
      throw error;
    }
  }

  // Phone number validation during update
  if (updateData.phone !== undefined) {
    if (!/^\+91[0-9]{10}$/.test(updateData.phone)) {
      const error = new Error(
        "Phone number must start with +91 and contain exactly 10 digits",
      );
      error.statusCode = 400;
      throw error;
    }
  }

  // Status validation during update
  if (
    updateData.status !== undefined &&
    !["active", "inactive"].includes(updateData.status)
  ) {
    const error = new Error("Status must be active or inactive");
    error.statusCode = 400;
    throw error;
  }

  // Find and update school
  const school = await School.findOneAndUpdate(
    { code: schoolCode },
    { $set: updateData },
    { new: true, runValidators: true },
  );

  if (!school) {
    const error = new Error("School not found");
    error.statusCode = 404;
    throw error;
  }

  return school;
};

module.exports = {
  createSchoolService,
  getSchoolByCodeService,
  updateSchoolService,
};
