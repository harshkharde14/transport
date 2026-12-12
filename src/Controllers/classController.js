const {
  createClassService,
  getClassesService,
  updateClassService,
} = require("../Services/classService");

// POST: Create Class
const createClassController = async (req, res) => {
  try {
    const data = req.body;

    const newClass = await createClassService(data);

    return res.status(201).json({
      success: true,
      message: "Class created successfully",
      data: newClass,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message || "Internal server error",
    });
  }
};

// GET: Get All Classes
const getClassesController = async (req, res) => {
  try {
    const { school_id, status } = req.query;

    const classes = await getClassesService(school_id, status);

    return res.status(200).json({
      success: true,
      message: "Classes retrieved successfully",
      data: classes,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message || "Internal server error",
    });
  }
};

// PATCH: Update Class
const updateClassController = async (req, res) => {
  try {
    const updatedClass = await updateClassService(req.params.id, req.body);

    return res.status(200).json({
      success: true,
      message: "Class updated successfully",
      data: updatedClass,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message || "Internal server error",
    });
  }
};

// Export controllers
module.exports = {
  createClassController,
  getClassesController,
  updateClassController,
};
