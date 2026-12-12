const express = require("express");
const router = express.Router();

const {
  createClassController,
  getClassesController,
  updateClassController,
} = require("../Controllers/classController");

// Create Class
router.post("/classes", createClassController);

// Get Classes
router.get("/classes", getClassesController);

// Update Class
router.patch("/classes/:id", updateClassController);

module.exports = router;
