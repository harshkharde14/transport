const { createSectionService } = require("../Services/sectionService");

// POST: Create Section
const createSectionController = async (req, res) => {
  try {
    const newSection = await createSectionService(req.body);

    return res.status(201).json({
      success: true,
      message: "Section created successfully",
      data: newSection,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message || "Internal server error",
    });
  }
};

module.exports = {
  createSectionController,
};
