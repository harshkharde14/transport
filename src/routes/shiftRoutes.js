const express = require("express");
const router = express.Router();

const {
  createShiftController,
  getAllShiftsController,
  updateShiftController,
} = require("../Controllers/shiftController");

// Create Shift API
router.post("/shifts", createShiftController);
router.get("/shifts", getAllShiftsController);
router.patch("/shifts/:id", updateShiftController);

module.exports = router;
