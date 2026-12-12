const {
  createParentService,
  getParentsService,
  getParentByIdService,
} = require("../Services/parentService");

// =====================================
// POST: Create Parent
// =====================================
const createParentController = async (req, res) => {
  try {
    const result = await createParentService(req.body);

    return res.status(201).json({
      success: true,
      message: "Parent and User accounts created successfully",
      data: result,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// =====================================
// GET: Get All Parents
// =====================================
const getParentsController = async (req, res) => {
  try {
    const result = await getParentsService(req.query);

    return res.status(200).json({
      success: true,
      message: "Parents fetched successfully",
      data: result,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// =====================================
// GET: Get Parent By ID
// =====================================
const getParentByIdController = async (req, res) => {
  try {
    const { id } = req.params;

    const parent = await getParentByIdService(id);

    return res.status(200).json({
      success: true,
      message: "Parent fetched successfully",
      data: parent,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// =====================================
// Export Controllers
// =====================================
module.exports = {
  createParentController,
  getParentsController,
  getParentByIdController,
};
