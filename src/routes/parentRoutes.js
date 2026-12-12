
const express = require("express");
const router = express.Router();

const {
  createParentController,
  getParentsController,
  getParentByIdController,
} = require("../Controllers/parentController");

// POST: Create Parent
router.post("/", createParentController);

// GET: Get All Parents
router.get("/", getParentsController);

// GET: Get Parent By ID
router.get("/:id", getParentByIdController);

module.exports = router;
