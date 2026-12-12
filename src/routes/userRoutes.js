const express = require("express");
const router = express.Router();

const {
  createUserController,
  getAllUsersController,
  getUserByIdController,
  updateUserController,
} = require("../Controllers/userController");

// POST: Create User
router.post("/", createUserController);

// GET: Get All Users
router.get("/", getAllUsersController);

// GET: Get User By ID
router.get("/:id", getUserByIdController);

// PATCH: Update User
router.patch("/:id", updateUserController);

module.exports = router;
