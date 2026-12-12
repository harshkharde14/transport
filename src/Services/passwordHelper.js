
const bcrypt = require("bcryptjs");

// =====================================
// 1. Generate Parent Password
// =====================================
const generateParentPassword = (fullName) => {

  // Validate name
  if (!fullName || typeof fullName !== "string") {
    throw new Error("Valid parent name is required");
  }

  // Get first name
  const firstName = fullName.trim().split(/\s+/)[0];

  // Take first three letters
  const firstThreeLetters = firstName.slice(0, 3);

  // Validate minimum length
  if (firstThreeLetters.length !== 3) {
    throw new Error("Parent name must contain at least 3 characters");
  }

  // First letter capital, next two lowercase
  const passwordPrefix =
    firstThreeLetters.charAt(0).toUpperCase() +
    firstThreeLetters.slice(1).toLowerCase();

  // Generate password
  const password = `${passwordPrefix}@123`;

  return password;
};

// =====================================
// 2. Hash Password Using bcrypt
// =====================================
const hashPassword = async (password) => {

  const saltRounds = 10;

  const hashedPassword = await bcrypt.hash(
    password,
    saltRounds
  );

  return hashedPassword;
};

// =====================================
// Export Helpers
// =====================================
module.exports = {
  generateParentPassword,
  hashPassword,
};
