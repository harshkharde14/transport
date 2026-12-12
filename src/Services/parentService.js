const mongoose = require("mongoose");
const Parent = require("../Models/Parent");
const User = require("../Models/user");
const School = require("../Models/School");

const { generateParentPassword, hashPassword } = require("./passwordHelper");

// =====================================
// Helper: Validate Phone Number
// =====================================
const isValidPhone = (phone) => {
  return /^\+[1-9]\d{7,14}$/.test(phone);
};

// =====================================
// Helper: Escape Regex Characters
// =====================================
const escapeRegex = (value) => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

// =====================================
// Helper: Validate Guardian
// =====================================
const validateGuardian = (guardian, name) => {
  if (!guardian || typeof guardian !== "object" || Array.isArray(guardian)) {
    throw new Error(`${name} details are required`);
  }

  if (typeof guardian.full_name !== "string" || !guardian.full_name.trim()) {
    throw new Error(`${name} full name is required`);
  }

  if (typeof guardian.phone !== "string" || !guardian.phone.trim()) {
    throw new Error(`${name} phone number is required`);
  }

  const phone = guardian.phone.trim();

  if (!isValidPhone(phone)) {
    throw new Error(`Enter a valid ${name} phone number`);
  }

  const address = guardian.address;

  if (!address || typeof address !== "object" || Array.isArray(address)) {
    throw new Error(`${name} address is required`);
  }

  const addressFields = ["line1", "city", "state", "postal_code", "country"];

  for (const field of addressFields) {
    if (address[field] !== undefined && typeof address[field] !== "string") {
      throw new Error(`${name} ${field} must be a string`);
    }
  }

  return {
    full_name: guardian.full_name.trim(),
    phone,
    address: {
      line1: address.line1?.trim() || "",
      city: address.city?.trim() || "",
      state: address.state?.trim() || "",
      postal_code: address.postal_code?.trim() || "",
      country: address.country?.trim().toUpperCase() || "IN",
    },
  };
};

// =====================================
// POST: Create Parent + User Accounts
// =====================================
const createParentService = async (data) => {
  // Step 1: Validate request
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new Error("Invalid request data");
  }

  const { school_id } = data;

  if (!school_id || !mongoose.isValidObjectId(school_id)) {
    throw new Error("Valid school ID is required");
  }

  // Step 2: Validate mother
  const mother = validateGuardian(data.mother, "Mother");

  // Step 3: Validate father
  const father = validateGuardian(data.father, "Father");

  // Step 4: Both guardians need separate mobile numbers
  if (mother.phone === father.phone) {
    throw new Error("Mother and Father must have different mobile numbers");
  }

  // Step 5: Start MongoDB transaction
  const session = await mongoose.startSession();

  let result;

  try {
    await session.withTransaction(async () => {
      // Step 6: Check school exists
      const schoolExists = await School.exists({
        _id: school_id,
      }).session(session);

      if (!schoolExists) {
        throw new Error("School not found");
      }

      // Step 7: Check duplicate mobile numbers
      const existingUsers = await User.find({
        school_id,
        phone: {
          $in: [mother.phone, father.phone],
        },
      }).session(session);

      if (existingUsers.length > 0) {
        throw new Error("Mother or Father mobile number is already registered");
      }

      // Step 8: Generate passwords
      const motherPassword = generateParentPassword(mother.full_name);
      const fatherPassword = generateParentPassword(father.full_name);

      // Step 9: Hash passwords
      const [motherHash, fatherHash] = await Promise.all([
        hashPassword(motherPassword),
        hashPassword(fatherPassword),
      ]);

      // Step 10: Create Mother and Father User accounts
      const createdUsers = await User.create(
        [
          {
            school_id,
            full_name: mother.full_name,
            phone: mother.phone,
            password_hash: motherHash,
            roles: ["parent"],
            status: "active",
          },
          {
            school_id,
            full_name: father.full_name,
            phone: father.phone,
            password_hash: fatherHash,
            roles: ["parent"],
            status: "active",
          },
        ],
        { session },
      );

      // Step 11: Connect User IDs with Parent details
      const parentData = {
        school_id,

        mother: {
          ...mother,
          user_id: createdUsers[0]._id,
        },

        father: {
          ...father,
          user_id: createdUsers[1]._id,
        },
      };

      // Step 12: Save Parent document
      const createdParents = await Parent.create([parentData], { session });

      // Step 13: Prepare response
      result = {
        parent: createdParents[0],
        login_credentials: {
          mother: {
            name: mother.full_name,
            phone: mother.phone,
            password: motherPassword,
          },
          father: {
            name: father.full_name,
            phone: father.phone,
            password: fatherPassword,
          },
        },
      };
    });

    return result;
  } finally {
    // Step 14: End transaction session
    await session.endSession();
  }
};

// =====================================
// GET: Get All Parents
// =====================================
const getParentsService = async (query) => {
  const { search, page = 1, limit = 10 } = query;

  const currentPage = Number(page);
  const pageLimit = Number(limit);

  if (!Number.isInteger(currentPage) || currentPage < 1) {
    throw new Error("Page must be a positive integer");
  }

  if (!Number.isInteger(pageLimit) || pageLimit < 1 || pageLimit > 100) {
    throw new Error("Limit must be between 1 and 100");
  }

  const filter = {};

  if (search !== undefined) {
    if (typeof search !== "string" || !search.trim()) {
      throw new Error("Search must be a non-empty string");
    }

    const searchRegex = new RegExp(escapeRegex(search.trim()), "i");

    filter.$or = [
      { "mother.full_name": searchRegex },
      { "mother.phone": searchRegex },
      { "father.full_name": searchRegex },
      { "father.phone": searchRegex },
    ];
  }

  const skip = (currentPage - 1) * pageLimit;

  const [parents, total] = await Promise.all([
    Parent.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(pageLimit)
      .lean(),

    Parent.countDocuments(filter),
  ]);

  return {
    parents,
    pagination: {
      total,
      page: currentPage,
      limit: pageLimit,
      totalPages: Math.ceil(total / pageLimit),
    },
  };
};

// =====================================
// GET: Get Parent By ID
// =====================================
const getParentByIdService = async (id) => {
  if (!id || !mongoose.isValidObjectId(id)) {
    throw new Error("Valid parent ID is required");
  }

  const parent = await Parent.findById(id).lean();

  if (!parent) {
    throw new Error("Parent not found");
  }

  return parent;
};

// =====================================
// Export Services
// =====================================
module.exports = {
  createParentService,
  getParentsService,
  getParentByIdService,
};
