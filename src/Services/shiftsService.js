const mongoose = require("mongoose");
const Shift = require("../Models/Shifts");
const School = require("../Models/School");

// Create Shift Service
const createShiftService = async (data) => {
  // Step 1: Validate School ID
  if (!data.school_id || !mongoose.isValidObjectId(data.school_id)) {
    const error = new Error("Valid school ID is required");
    error.statusCode = 400;
    throw error;
  }

  // Step 2: Check whether School exists
  const school = await School.findById(data.school_id);

  if (!school) {
    const error = new Error("School not found");
    error.statusCode = 404;
    throw error;
  }

  // Step 3: Validate Shift Name
  if (typeof data.name !== "string" || !data.name.trim()) {
    const error = new Error("Shift name is required");
    error.statusCode = 400;
    throw error;
  }

  // Step 4: Validate Start and End Time
  const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;

  if (typeof data.starts_at !== "string" || !timeRegex.test(data.starts_at)) {
    const error = new Error("Start time must be in HH:mm format");
    error.statusCode = 400;
    throw error;
  }

  if (typeof data.ends_at !== "string" || !timeRegex.test(data.ends_at)) {
    const error = new Error("End time must be in HH:mm format");
    error.statusCode = 400;
    throw error;
  }

  // Step 5: Validate Start and End Time Order
  if (data.starts_at >= data.ends_at) {
    const error = new Error("End time must be after start time");
    error.statusCode = 400;
    throw error;
  }

  // Step 6: Validate Status
  if (
    data.status !== undefined &&
    !["active", "inactive"].includes(data.status)
  ) {
    const error = new Error("Status must be active or inactive");
    error.statusCode = 400;
    throw error;
  }

  // Step 7: Check Duplicate Shift Name in Same School
  const existingShift = await Shift.findOne({
    school_id: school._id,
    name: { $regex: `^${data.name.trim()}$`, $options: "i" },
  });

  if (existingShift) {
    const error = new Error("Shift name already exists in this school");
    error.statusCode = 409;
    throw error;
  }

  // Step 8: Create Shift
  const shift = await Shift.create({
    school_id: school._id,
    name: data.name.trim(),
    starts_at: data.starts_at,
    ends_at: data.ends_at,
    status: data.status || "active",
  });

  return shift;
};
// GET All Shifts Service
const getAllShiftsService = async () => {
  const shifts = await Shift.find()
    .populate("school_id", "name code")
    .sort({ createdAt: -1 });

  return shifts;
};

// PATCH: Update Shift *******************************************************
const updateShiftService = async (id, data) => {
  // Step 1: Validate Shift ID
  if (!mongoose.isValidObjectId(id)) {
    const error = new Error("Invalid shift ID");
    error.statusCode = 400;
    throw error;
  }

  // Step 2: Validate request body
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    const error = new Error("Request body must be a valid object");
    error.statusCode = 400;
    throw error;
  }

  // Step 3: Reject empty body
  const receivedFields = Object.keys(data);

  if (receivedFields.length === 0) {
    const error = new Error("Request body cannot be empty");
    error.statusCode = 400;
    throw error;
  }

  // Step 4: Allow only these fields
  const allowedFields = ["name", "starts_at", "ends_at", "status"];

  const invalidFields = receivedFields.filter(
    (field) => !allowedFields.includes(field),
  );

  if (invalidFields.length > 0) {
    const error = new Error(
      `Fields cannot be updated: ${invalidFields.join(", ")}`,
    );
    error.statusCode = 400;
    throw error;
  }

  // Step 5: Find existing Shift
  const existingShift = await Shift.findById(id);

  if (!existingShift) {
    const error = new Error("Shift not found");
    error.statusCode = 404;
    throw error;
  }

  // Step 6: Validate name
  if (data.name !== undefined) {
    if (typeof data.name !== "string" || !data.name.trim()) {
      const error = new Error("Shift name must be a non-empty string");
      error.statusCode = 400;
      throw error;
    }
  }

  // Step 7: Validate time format (24-hour HH:mm)
  const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;

  for (const field of ["starts_at", "ends_at"]) {
    if (data[field] !== undefined) {
      if (typeof data[field] !== "string" || !timeRegex.test(data[field])) {
        const error = new Error(
          `${field} must be in HH:mm format (example: 09:30)`,
        );
        error.statusCode = 400;
        throw error;
      }
    }
  }

  // Step 8: Validate status
  if (data.status !== undefined) {
    if (!["active", "inactive"].includes(data.status)) {
      const error = new Error("Status must be active or inactive");
      error.statusCode = 400;
      throw error;
    }
  }

  // Step 9: Check final start and end times
  // Jo field body mein nahi hai, uski existing value use hogi.
  const finalStartTime = data.starts_at ?? existingShift.starts_at;
  const finalEndTime = data.ends_at ?? existingShift.ends_at;

  if (finalStartTime >= finalEndTime) {
    const error = new Error("Start time must be earlier than end time");
    error.statusCode = 400;
    throw error;
  }

  // Step 10: Build update object using only allowed fields
  const updateData = {};

  for (const field of allowedFields) {
    if (data[field] !== undefined) {
      updateData[field] = field === "name" ? data[field].trim() : data[field];
    }
  }

  // Step 11: Update document and run schema validators
  // school_id is intentionally not included in updateData.
  const updatedShift = await Shift.findByIdAndUpdate(
    id,
    { $set: updateData },
    {
      new: true,
      runValidators: true,
    },
  );

  if (!updatedShift) {
    const error = new Error("Shift not found");
    error.statusCode = 404;
    throw error;
  }

  return updatedShift;
};

module.exports = {
  createShiftService,
  getAllShiftsService,
  updateShiftService,
};
