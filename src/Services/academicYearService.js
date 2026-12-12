const mongoose = require("mongoose");
const AcademicYear = require("../Models/AcademicYear");

const ALLOWED_STATUSES = ["planned", "active", "closed"];

// Validate Academic Year: YYYY-YYYY
const validateYearName = (value) => {
  if (typeof value !== "string" || !value.trim()) {
    const error = new Error("Academic year is required");
    error.statusCode = 400;
    throw error;
  }

  const yearName = value.trim();
  const yearRegex = /^(\d{4})-(\d{4})$/;
  const match = yearName.match(yearRegex);

  if (!match) {
    const error = new Error("Academic year must be in YYYY-YYYY format");
    error.statusCode = 400;
    throw error;
  }

  const startYear = Number(match[1]);
  const endYear = Number(match[2]);

  if (endYear !== startYear + 1) {
    const error = new Error("End year must be one year after start year");
    error.statusCode = 400;
    throw error;
  }

  return yearName;
};

// Validate date: YYYY-MM-DD
const parseDate = (value, fieldName) => {
  if (
    typeof value !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
    Number.isNaN(Date.parse(value)) ||
    new Date(value).toISOString().slice(0, 10) !== value
  ) {
    const error = new Error(
      `${fieldName} must be a valid date in YYYY-MM-DD format`,
    );
    error.statusCode = 400;
    throw error;
  }

  return new Date(`${value}T00:00:00.000Z`);
};

// Validate date range
const validateDateRange = (startDate, endDate) => {
  if (endDate <= startDate) {
    const error = new Error("End date must be after start date");
    error.statusCode = 400;
    throw error;
  }
};

// Validate status
const validateStatus = (value) => {
  if (!ALLOWED_STATUSES.includes(value)) {
    const error = new Error("Status must be planned, active or closed");
    error.statusCode = 400;
    throw error;
  }

  return value;
};

// Ek time pe sirf ek active year: baaki active years ko close karo
const closeOtherActiveYears = async (excludeId = null) => {
  const filter = { status: "active" };

  if (excludeId) {
    filter._id = { $ne: excludeId };
  }

  await AcademicYear.updateMany(filter, {
    $set: { status: "closed", is_current: false },
  });
};

// CREATE Academic Year
const createAcademicYear = async (data) => {
  const { name, starts_on, ends_on, status } = data;

  const academicYearName = validateYearName(name);
  const startDate = parseDate(starts_on, "Start date");
  const endDate = parseDate(ends_on, "End date");
  const yearStatus = validateStatus(status || "planned");

  validateDateRange(startDate, endDate);

  if (yearStatus === "active") {
    await closeOtherActiveYears();
  }

  return await AcademicYear.create({
    name: academicYearName,
    starts_on: startDate,
    ends_on: endDate,
    status: yearStatus,
    is_current: yearStatus === "active",
  });
};

// GET All Academic Years
const getAllAcademicYears = async (filters = {}) => {
  const query = {};

  if (filters.status) {
    if (!ALLOWED_STATUSES.includes(filters.status)) {
      const error = new Error("Invalid academic year status");
      error.statusCode = 400;
      throw error;
    }

    query.status = filters.status;
  }

  if (filters.is_current !== undefined) {
    if (!["true", "false"].includes(filters.is_current)) {
      const error = new Error("is_current must be true or false");
      error.statusCode = 400;
      throw error;
    }

    query.is_current = filters.is_current === "true";
  }

  return await AcademicYear.find(query).sort({
    starts_on: -1,
  });
};

// GET Academic Year By ID
const getAcademicYearById = async (id) => {
  if (!mongoose.isValidObjectId(id)) {
    const error = new Error("Invalid academic year ID");
    error.statusCode = 400;
    throw error;
  }

  const academicYear = await AcademicYear.findById(id);

  if (!academicYear) {
    const error = new Error("Academic year not found");
    error.statusCode = 404;
    throw error;
  }

  return academicYear;
};

// UPDATE Academic Year
const updateAcademicYear = async (id, data) => {
  if (!mongoose.isValidObjectId(id)) {
    const error = new Error("Invalid academic year ID");
    error.statusCode = 400;
    throw error;
  }

  const academicYear = await AcademicYear.findById(id);

  if (!academicYear) {
    const error = new Error("Academic year not found");
    error.statusCode = 404;
    throw error;
  }

  if (academicYear.status === "closed") {
    const error = new Error("Closed academic years cannot be updated");
    error.statusCode = 400;
    throw error;
  }

  const allowedFields = ["name", "starts_on", "ends_on", "status"];
  const receivedFields = Object.keys(data);

  if (receivedFields.length === 0) {
    const error = new Error("Provide at least one field to update");
    error.statusCode = 400;
    throw error;
  }

  const invalidFields = receivedFields.filter(
    (field) => !allowedFields.includes(field),
  );

  if (invalidFields.length > 0) {
    const error = new Error(
      `These fields cannot be updated: ${invalidFields.join(", ")}`,
    );
    error.statusCode = 400;
    throw error;
  }

  if (data.name !== undefined) {
    academicYear.name = validateYearName(data.name);
  }

  if (data.starts_on !== undefined) {
    academicYear.starts_on = parseDate(data.starts_on, "Start date");
  }

  if (data.ends_on !== undefined) {
    academicYear.ends_on = parseDate(data.ends_on, "End date");
  }

  validateDateRange(academicYear.starts_on, academicYear.ends_on);

  if (data.status !== undefined) {
    const newStatus = validateStatus(data.status);

    // Active year ko wapas planned nahi kar sakte
    if (academicYear.status === "active" && newStatus === "planned") {
      const error = new Error(
        "Active academic year cannot be moved back to planned",
      );
      error.statusCode = 400;
      throw error;
    }

    if (newStatus === "active" && academicYear.status !== "active") {
      await closeOtherActiveYears(academicYear._id);
    }

    academicYear.status = newStatus;
    academicYear.is_current = newStatus === "active";
  }

  return await academicYear.save();
};

module.exports = {
  createAcademicYear,
  getAllAcademicYears,
  getAcademicYearById,
  updateAcademicYear,
};
