const {
  createUserService,
  getAllUsersService,
  getUserByIdService,
  updateUserService,
} = require("../Services/userService");

// =====================================
// POST: Create User
// =====================================
const createUserController = async (req, res) => {
  try {
    const user = await createUserService(req.body);

    return res.status(201).json({
      success: true,
      message: "User created successfully",
      data: user,
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Internal server error",
    });
  }
};

// =====================================
// GET: Get All Users
// =====================================
const getAllUsersController = async (req, res) => {
  try {
    const { school_id, status } = req.query;

    const users = await getAllUsersService(school_id, status);

    return res.status(200).json({
      success: true,
      message: "Users fetched successfully",
      total: users.length,
      data: users,
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Internal server error",
    });
  }
};

// =====================================
// GET: Get User By ID
// =====================================
const getUserByIdController = async (req, res) => {
  try {
    const user = await getUserByIdService(req.params.id);

    return res.status(200).json({
      success: true,
      message: "User fetched successfully",
      data: user,
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Internal server error",
    });
  }
};

// =====================================
// PATCH: Update User
// =====================================
const updateUserController = async (req, res) => {
  try {
    const user = await updateUserService(req.params.id, req.body);

    return res.status(200).json({
      success: true,
      message: "User updated successfully",
      data: user,
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Internal server error",
    });
  }
};

// =====================================
// Export Controllers
// =====================================
module.exports = {
  createUserController,
  getAllUsersController,
  getUserByIdController,
  updateUserController,
};
