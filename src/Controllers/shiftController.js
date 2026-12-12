const {
  createShiftService,
  getAllShiftsService,
  updateShiftService,
} = require("../Services/shiftsService");

// Create Shift Controller
const createShiftController = async (req, res) => {
  try {
    // Step 1: Request body se data lena
    const data = req.body;

    // Step 2: Service ko call karna
    const shift = await createShiftService(data);

    // Step 3: Success response bhejna
    return res.status(201).json({
      success: true,
      message: "Shift created successfully",
      data: shift,
    });
  } catch (error) {
    // Step 4: Error response bhejna
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Internal server error",
    });
  }
};

// GET All Shifts Controller
const getAllShiftsController = async (req, res) => {
  try {
    const shifts = await getAllShiftsService();

    return res.status(200).json({
      success: true,
      count: shifts.length,
      data: shifts,
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Internal server error",
    });
  }
};

// PATCH: Update Shift
const updateShiftController = async (req, res) => {
  try {
    const shift = await updateShiftService(req.params.id, req.body);

    return res.status(200).json({
      success: true,
      message: "Shift updated successfully",
      data: shift,
    });
  } catch (error) {
    console.error("Update Shift Error:", error);
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode ? error.message : "Internal server error",
    });
  }
};

module.exports = {
  createShiftController,
  getAllShiftsController,
  updateShiftController,
};
