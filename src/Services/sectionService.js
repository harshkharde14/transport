const mongoose = require("mongoose");

const Section = require("../Models/section");
const AcademicYear = require("../Models/AcademicYear");
const Class = require("../Models/class");
const Shift = require("../Models/Shifts");

// Create Section Service
const createSectionService = async (data) => {
  // Step 1: Validate request body
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new Error("Request body must be an object");
  }

  // Step 2: Validate Academic Year ID
  if (!data.academic_year_id) {
    throw new Error("Academic Year ID is required");
  }

  if (!mongoose.isValidObjectId(data.academic_year_id)) {
    throw new Error("Invalid Academic Year ID");
  }

  // Step 3: Check Academic Year exists
  const academicYear = await AcademicYear.findById(data.academic_year_id);

  if (!academicYear) {
    throw new Error("Academic Year not found");
  }

  // Step 4: Validate Class ID
  if (!data.class_id) {
    throw new Error("Class ID is required");
  }

  if (!mongoose.isValidObjectId(data.class_id)) {
    throw new Error("Invalid Class ID");
  }

  // Step 5: Check Class exists
  const existingClass = await Class.findById(data.class_id);

  if (!existingClass) {
    throw new Error("Class not found");
  }

  // Step 6: Validate Shift ID
  if (!data.shift_id) {
    throw new Error("Shift ID is required");
  }

  if (!mongoose.isValidObjectId(data.shift_id)) {
    throw new Error("Invalid Shift ID");
  }

  // Step 7: Check Shift exists
  const existingShift = await Shift.findById(data.shift_id);

  if (!existingShift) {
    throw new Error("Shift not found");
  }

  // Step 8: Validate Section Name
  if (typeof data.name !== "string" || !data.name.trim()) {
    throw new Error("Section name is required");
  }

  const name = data.name.trim().toUpperCase();

  // Step 9: Validate Capacity
  if (!Number.isInteger(data.capacity) || data.capacity < 1) {
    throw new Error("Capacity must be a positive integer");
  }

  // Step 10: Validate Status
  const status = data.status ?? "active";

  if (!["active", "inactive"].includes(status)) {
    throw new Error("Status must be active or inactive");
  }

  // Step 11: Check duplicate Section
  const existingSection = await Section.findOne({
    academic_year_id: data.academic_year_id,
    class_id: data.class_id,
    shift_id: data.shift_id,
    name,
  });

  if (existingSection) {
    throw new Error("Section already exists for this class, year and shift");
  }

  // Step 12: Create Section
  const newSection = await Section.create({
    academic_year_id: data.academic_year_id,
    class_id: data.class_id,
    shift_id: data.shift_id,
    name,
    capacity: data.capacity,
    status,
  });

  return newSection;
};

module.exports = {
  createSectionService,
};
