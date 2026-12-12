const mongoose = require("mongoose");

const AdmissionApplication = require("../Models/admissionApplications");
const School = require("../Models/School");
const Parent = require("../Models/Parent");
const AcademicYear = require("../Models/AcademicYear");
const ClassModel = require("../Models/class");
const Shift = require("../Models/Shifts");

// =====================================
// 1. Common Error Helper
// =====================================

const createError = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// =====================================
// 2. ObjectId Validation
// =====================================

const validateObjectId = (id, fieldName) => {
  if (!id || !mongoose.isValidObjectId(id)) {
    throw createError(`Invalid or missing ${fieldName}`);
  }
};

// =====================================
// 3. Generate Application Number
// =====================================

const generateApplicationNumber = async (schoolId) => {
  const year = new Date().getFullYear();

  const counterId = `admission_application_${schoolId}_${year}`;

  const counterCollection = mongoose.connection.collection("counters");

  const counter = await counterCollection.findOneAndUpdate(
    { _id: counterId },
    { $inc: { sequence: 1 } },
    {
      upsert: true,
      returnDocument: "after",
    },
  );

  const sequence = counter?.sequence ?? counter?.value?.sequence;

  if (!sequence) {
    throw createError("Unable to generate application number", 500);
  }

  const serialNumber = String(sequence).padStart(4, "0");

  return `APP-${year}-${serialNumber}`;
};

// =====================================
// 4. CREATE ADMISSION APPLICATION
// =====================================

const createAdmissionApplicationService = async (data) => {
  const { school_id, parent_id, admission } = data;

  // Validate School ID and Parent ID
  validateObjectId(school_id, "school_id");
  validateObjectId(parent_id, "parent_id");

  // Validate admission object
  if (!admission || typeof admission !== "object") {
    throw createError("Admission details are required");
  }

  const {
    academic_year_id,
    requested_class_id,
    requested_shift_id,
    child,
    relationship_to_child,
    transport_interest = false,
  } = admission;

  // Validate reference IDs
  validateObjectId(academic_year_id, "academic_year_id");
  validateObjectId(requested_class_id, "requested_class_id");
  validateObjectId(requested_shift_id, "requested_shift_id");

  // Validate child details
  if (!child || typeof child !== "object") {
    throw createError("Child details are required");
  }

  const { full_name, date_of_birth, gender } = child;

  if (!full_name || typeof full_name !== "string" || !full_name.trim()) {
    throw createError("Child full_name is required");
  }

  if (!date_of_birth || Number.isNaN(Date.parse(date_of_birth))) {
    throw createError("Valid date_of_birth is required");
  }

  if (new Date(date_of_birth) > new Date()) {
    throw createError("Date of birth cannot be in the future");
  }

  if (gender && !["male", "female", "other"].includes(gender)) {
    throw createError("Invalid child gender");
  }

  if (!["mother", "father"].includes(relationship_to_child)) {
    throw createError("Relationship must be mother or father");
  }

  if (typeof transport_interest !== "boolean") {
    throw createError("transport_interest must be true or false");
  }

  // Check School
  const school = await School.findById(school_id);

  if (!school) {
    throw createError("School not found", 404);
  }

  // Check Parent
  const parent = await Parent.findById(parent_id);

  if (!parent) {
    throw createError("Parent not found", 404);
  }

  // Check Academic Year
  const academicYear = await AcademicYear.findById(academic_year_id);

  if (!academicYear) {
    throw createError("Academic year not found", 404);
  }

  // Check Class belongs to School
  const classData = await ClassModel.findOne({
    _id: requested_class_id,
    school_id,
  });

  if (!classData) {
    throw createError("Class not found for this school", 404);
  }

  // Check Shift
  const shift = await Shift.findById(requested_shift_id);

  if (!shift) {
    throw createError("Shift not found", 404);
  }

  // Generate Application Number
  const application_no = await generateApplicationNumber(school_id);

  // Save Application
  const application = await AdmissionApplication.create({
    school_id,
    parent_id,
    application_no,
    admission: {
      academic_year_id,
      requested_class_id,
      requested_shift_id,
      child: {
        full_name: full_name.trim(),
        date_of_birth: new Date(date_of_birth),
        gender,
      },
      relationship_to_child,
      transport_interest,
    },
  });

  return application;
};

// =====================================
// 5. GET ALL ADMISSION APPLICATIONS
// =====================================

const getAllAdmissionApplicationsService = async ({
  school_id,
  page = 1,
  limit = 10,
  status,
}) => {
  // Validate School ID
  validateObjectId(school_id, "school_id");

  // Validate pagination
  page = Number(page);
  limit = Number(limit);

  if (!Number.isInteger(page) || page < 1) {
    throw createError("Page must be a positive integer");
  }

  if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
    throw createError("Limit must be between 1 and 100");
  }

  // Check School
  const school = await School.findById(school_id);

  if (!school) {
    throw createError("School not found", 404);
  }

  // Prepare filter
  const filter = { school_id };

  if (status) {
    const allowedStatuses = ["pending", "under_review", "approved", "rejected"];

    if (!allowedStatuses.includes(status)) {
      throw createError("Invalid application status");
    }

    filter.status = status;
  }

  // Calculate pagination
  const skip = (page - 1) * limit;

  // Fetch applications and total count
  const [applications, totalApplications] = await Promise.all([
    AdmissionApplication.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    AdmissionApplication.countDocuments(filter),
  ]);

  return {
    applications,
    pagination: {
      current_page: page,
      per_page: limit,
      total_applications: totalApplications,
      total_pages: Math.ceil(totalApplications / limit),
    },
  };
};

// =====================================
// 6. UPDATE ADMISSION APPLICATION STATUS
// =====================================

const updateAdmissionApplicationService = async ({
  school_id,
  application_id,
  status,
  reviewed_by,
}) => {
  // Validate IDs
  validateObjectId(school_id, "school_id");
  validateObjectId(application_id, "application_id");

  if (reviewed_by) {
    validateObjectId(reviewed_by, "reviewed_by");
  }

  // Validate status
  const allowedStatuses = ["pending", "under_review", "approved", "rejected"];

  if (!status || !allowedStatuses.includes(status)) {
    throw createError("Invalid application status");
  }

  // Find application belonging to this school
  const application = await AdmissionApplication.findOne({
    _id: application_id,
    school_id,
  });

  if (!application) {
    throw createError("Admission application not found", 404);
  }

  // Validate status transition
  const allowedTransitions = {
    pending: ["under_review"],
    under_review: ["approved", "rejected"],
    approved: [],
    rejected: [],
  };

  if (!allowedTransitions[application.status]?.includes(status)) {
    throw createError(
      `Cannot change status from ${application.status} to ${status}`,
    );
  }

  // Update review information
  application.status = status;

  if (status === "approved" || status === "rejected") {
    if (!reviewed_by) {
      throw createError("reviewed_by is required for approval or rejection");
    }

    application.reviewed_by = reviewed_by;
    application.reviewed_at = new Date();
  }

  // Save updated application
  await application.save();

  return application;
};

// =====================================
// 7. EXPORT ALL SERVICES
// =====================================

module.exports = {
  createAdmissionApplicationService,
  getAllAdmissionApplicationsService,
  updateAdmissionApplicationService,
};
