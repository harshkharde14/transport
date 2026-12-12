const mongoose = require("mongoose");
const Class = require("../Models/class");
const School = require("../Models/School");

// Create Class Service
const createClassService = async (data) => {
  // Validate School ID
  if (!data.school_id) {
    throw new Error("School ID is required");
  }

  if (!mongoose.isValidObjectId(data.school_id)) {
    throw new Error("Invalid School ID");
  }

  // Check School exists
  const school = await School.findById(data.school_id);

  if (!school) {
    throw new Error("School not found");
  }

  // Validate Class Code
  if (typeof data.code !== "string" || !data.code.trim()) {
    throw new Error("Class code is required");
  }

  const code = data.code.trim().toUpperCase();

  // Validate Class Name
  if (typeof data.name !== "string" || !data.name.trim()) {
    throw new Error("Class name is required");
  }

  const name = data.name.trim();

  // Validate Sort Order
  if (
    data.sort_order === undefined ||
    !Number.isInteger(data.sort_order) ||
    data.sort_order < 1
  ) {
    throw new Error("Sort order must be a positive integer");
  }

  // Validate Status
  const status = data.status ?? "active";

  if (!["active", "inactive"].includes(status)) {
    throw new Error("Status must be active or inactive");
  }

  // Check duplicate Class Code within the same School
  const existingClass = await Class.findOne({
    school_id: data.school_id,
    code,
  });

  if (existingClass) {
    throw new Error("Class code already exists in this school");
  }

  // Create Class
  const newClass = await Class.create({
    school_id: data.school_id,
    code,
    name,
    sort_order: data.sort_order,
    status,
  });

  return newClass;
};

//get classess*******************************************************************

const getClassesService = async (schoolId, status) => {
  // Step 1: Validate School ID
  if (!schoolId || !mongoose.isValidObjectId(schoolId)) {
    throw new Error("Valid school ID is required");
  }

  // Step 2: Check School exists
  const school = await School.findById(schoolId);

  if (!school) {
    throw new Error("School not found");
  }

  // Step 3: Prepare filter
  const filter = {
    school_id: schoolId,
  };

  // Step 4: Validate optional status
  if (status !== undefined) {
    if (!["active", "inactive"].includes(status)) {
      throw new Error("Status must be active or inactive");
    }

    filter.status = status;
  }

  // Step 5: Get classes in display order
  const classes = await Class.find(filter).sort({
    sort_order: 1,
  });

  return classes;
};
//update class ******************************************************************************

const updateClassService = async (id, data) => {
  // Step 1: Validate Class ID
  if (!id || !mongoose.isValidObjectId(id)) {
    throw new Error("Valid Class ID is required");
  }

  // Step 2: Check Class exists
  const existingClass = await Class.findById(id);

  if (!existingClass) {
    throw new Error("Class not found");
  }

  // Step 3: Validate request body
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new Error("Request body must be an object");
  }

  // Step 4: Define allowed fields
  const allowedFields = ["code", "name", "sort_order", "status"];

  const receivedFields = Object.keys(data);

  if (receivedFields.length === 0) {
    throw new Error("At least one field is required to update");
  }

  // Step 5: Reject fields that cannot be updated
  const invalidFields = receivedFields.filter(
    (field) => !allowedFields.includes(field),
  );

  if (invalidFields.length > 0) {
    throw new Error(
      `These fields cannot be updated: ${invalidFields.join(", ")}`,
    );
  }

  // Step 6: Prepare update data
  const updateData = {};

  // Validate and update Class Code
  if (data.code !== undefined) {
    if (typeof data.code !== "string" || !data.code.trim()) {
      throw new Error("Class code is required");
    }

    const code = data.code.trim().toUpperCase();

    // Check duplicate code within the same school
    const duplicateClass = await Class.findOne({
      school_id: existingClass.school_id,
      code,
      _id: { $ne: id },
    });

    if (duplicateClass) {
      throw new Error("Class code already exists in this school");
    }

    updateData.code = code;
  }

  // Validate and update Class Name
  if (data.name !== undefined) {
    if (typeof data.name !== "string" || !data.name.trim()) {
      throw new Error("Class name is required");
    }

    updateData.name = data.name.trim();
  }

  // Validate and update Sort Order
  if (data.sort_order !== undefined) {
    if (!Number.isInteger(data.sort_order) || data.sort_order < 1) {
      throw new Error("Sort order must be a positive integer");
    }

    updateData.sort_order = data.sort_order;
  }

  // Validate and update Status
  if (data.status !== undefined) {
    if (!["active", "inactive"].includes(data.status)) {
      throw new Error("Status must be active or inactive");
    }

    updateData.status = data.status;
  }

  // Step 7: Update Class
  const updatedClass = await Class.findByIdAndUpdate(
    id,
    { $set: updateData },
    {
      new: true,
      runValidators: true,
    },
  );

  return updatedClass;
};

module.exports = {
  createClassService,
  getClassesService,
  updateClassService,
};
