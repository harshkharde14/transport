const express = require("express");
const router = express.Router();

const {
  createAcademicYearController,
  getAllAcademicYearsController,
  getAcademicYearByIdController,
  updateAcademicYearController,
} = require("../Controllers/academicYearController");

// Create
router.post("/academic-years", createAcademicYearController);

// Get All
router.get("/academic-years", getAllAcademicYearsController);

// Get By ID
router.get("/academic-years/:id", getAcademicYearByIdController);

// Update
router.put("/academic-years/:id", updateAcademicYearController);

module.exports = router;
