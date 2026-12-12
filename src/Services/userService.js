const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const User = require("../Models/user");
const School = require("../Models/School");

// ======================================
// Allowed Roles
// ======================================
const allowedRoles = [
  "school_admin",
  "admission_officer",
  "transport_admin",
  //"teacher",
  //"driver",
  "attendant",
  "gatekeeper",
  "parent",
];

// ======================================
// Allowed Statuses
// ======================================
const allowedStatuses = ["active", "blocked", "inactive"];

// ======================================
// Common Error Helper
// ======================================
const createError = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// ======================================
// Validate Phone
// ======================================
const validatePhone = (phone) => {
  if (typeof phone !== "string" || !/^\+[1-9]\d{7,14}$/.test(phone.trim())) {
    throw createError("Valid phone number is required");
  }

  return phone.trim();
};

// ======================================
// Validate Name
// ======================================
const validateName = (name) => {
  if (typeof name !== "string" || !name.trim()) {
    throw createError("Valid full name is required");
  }

  return name.trim();
};

// ======================================
// Validate Email
// ======================================
const validateEmail = (email) => {
  if (
    typeof email !== "string" ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
  ) {
    throw createError("Valid email is required");
  }

  return email.trim().toLowerCase();
};

// ======================================
// Validate Roles
// ======================================
const validateRoles = (roles) => {
  if (!Array.isArray(roles) || roles.length === 0) {
    throw createError("At least one role is required");
  }

  if (new Set(roles).size !== roles.length) {
    throw createError("Duplicate roles are not allowed");
  }

  const invalidRoles = roles.filter((role) => !allowedRoles.includes(role));

  if (invalidRoles.length > 0) {
    throw createError(`Invalid roles: ${invalidRoles.join(", ")}`);
  }

  return roles;
};

// ======================================
// Validate School
// ======================================
const validateSchool = async (school_id, session = null) => {
  if (!school_id || !mongoose.isValidObjectId(school_id)) {
    throw createError("Valid school ID is required");
  }

  let query = School.findById(school_id);

  if (session) {
    query = query.session(session);
  }

  const school = await query;

  if (!school) {
    throw createError("School not found", 404);
  }

  return school;
};

// ======================================
// POST: Create User
// ======================================
const createUserService = async (data) => {
  const { school_id, full_name, phone, email, password, roles, status } = data;

  // Validate required fields
  const name = validateName(full_name);
  const mobile = validatePhone(phone);

  await validateSchool(school_id);

  // Validate optional email
  let normalizedEmail = null;

  if (email !== undefined && email !== null && email !== "") {
    normalizedEmail = validateEmail(email);
  }

  // Validate password
  if (typeof password !== "string" || password.length < 6) {
    throw createError("Password must be at least 6 characters");
  }

  // Validate roles and status
  const userRoles = validateRoles(roles ?? ["parent"]);
  const userStatus = status ?? "active";

  if (!allowedStatuses.includes(userStatus)) {
    throw createError("Invalid user status");
  }

  // Check duplicate phone
  const existingPhone = await User.findOne({
    school_id,
    phone: mobile,
  });

  if (existingPhone) {
    throw createError("Mobile number already registered", 409);
  }

  // Check duplicate email
  if (normalizedEmail) {
    const existingEmail = await User.findOne({
      school_id,
      email: normalizedEmail,
    });

    if (existingEmail) {
      throw createError("Email already registered", 409);
    }
  }

  // Hash password
  const password_hash = await bcrypt.hash(password, 10);

  // Create User
  const user = await User.create({
    school_id,
    full_name: name,
    phone: mobile,
    email: normalizedEmail,
    password_hash,
    roles: userRoles,
    status: userStatus,
  });

  return User.findById(user._id);
};

// ======================================
// GET: Get All Users
// ======================================
const getAllUsersService = async (school_id, status) => {
  await validateSchool(school_id);

  if (status && !allowedStatuses.includes(status)) {
    throw createError("Invalid user status");
  }

  const filter = { school_id };

  if (status) {
    filter.status = status;
  }

  return User.find(filter).sort({ createdAt: -1 });
};

// ======================================
// GET: Get User By ID
// ======================================
const getUserByIdService = async (id) => {
  if (!id || !mongoose.isValidObjectId(id)) {
    throw createError("Valid user ID is required");
  }

  const user = await User.findById(id);

  if (!user) {
    throw createError("User not found", 404);
  }

  return user;
};

// ======================================
// PATCH: Update User
// ======================================
const updateUserService = async (id, data) => {
  if (!id || !mongoose.isValidObjectId(id)) {
    throw createError("Valid user ID is required");
  }

  const user = await User.findById(id);

  if (!user) {
    throw createError("User not found", 404);
  }

  const allowedFields = [
    "full_name",
    "phone",
    "email",
    "password",
    "roles",
    "status",
  ];

  const updateFields = Object.keys(data);

  if (updateFields.length === 0) {
    throw createError("At least one field is required");
  }

  const invalidFields = updateFields.filter(
    (field) => !allowedFields.includes(field),
  );

  if (invalidFields.length > 0) {
    throw createError(`Cannot update fields: ${invalidFields.join(", ")}`);
  }

  // Update name
  if (data.full_name !== undefined) {
    user.full_name = validateName(data.full_name);
  }

  // Update phone
  if (data.phone !== undefined) {
    const phone = validatePhone(data.phone);

    const duplicatePhone = await User.findOne({
      school_id: user.school_id,
      phone,
      _id: { $ne: id },
    });

    if (duplicatePhone) {
      throw createError("Mobile number already registered", 409);
    }

    user.phone = phone;
  }

  // Update email
  if (data.email !== undefined) {
    const email =
      data.email === null || data.email === ""
        ? null
        : validateEmail(data.email);

    if (email) {
      const duplicateEmail = await User.findOne({
        school_id: user.school_id,
        email,
        _id: { $ne: id },
      });

      if (duplicateEmail) {
        throw createError("Email already registered", 409);
      }
    }

    user.email = email;
  }

  // Update password
  if (data.password !== undefined) {
    if (typeof data.password !== "string" || data.password.length < 6) {
      throw createError("Password must be at least 6 characters");
    }

    user.password_hash = await bcrypt.hash(data.password, 10);
  }

  // Update roles
  if (data.roles !== undefined) {
    user.roles = validateRoles(data.roles);
  }

  // Update status
  if (data.status !== undefined) {
    if (!allowedStatuses.includes(data.status)) {
      throw createError("Invalid user status");
    }

    user.status = data.status;
  }

  await user.save();

  return User.findById(id);
};

// ======================================
// Export Services
// ======================================
module.exports = {
  createUserService,
  getAllUsersService,
  getUserByIdService,
  updateUserService,
};
