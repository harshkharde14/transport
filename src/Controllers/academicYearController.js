const {
  createAcademicYear,
  getAllAcademicYears,
  getAcademicYearById,
  updateAcademicYear,
} = require("../Services/academicYearService");

// CREATE Academic Year
const createAcademicYearController = async (req, res) => {
  try {
    const academicYear = await createAcademicYear(req.body);

    return res.status(201).json({
      success: true,
      message: "Academic year created successfully",
      data: academicYear,
    });
  } catch (error) {
    console.error("Create Academic Year Error:", error);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Internal server error",
    });
  }
};

// GET All Academic Years
const getAllAcademicYearsController = async (req, res) => {
  try {
    const filters = {
      status: req.query.status,
      is_current: req.query.is_current,
    };

    const academicYears = await getAllAcademicYears(filters);

    return res.status(200).json({
      success: true,
      count: academicYears.length,
      data: academicYears,
    });
  } catch (error) {
    console.error("Get Academic Years Error:", error);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Failed to fetch academic years",
    });
  }
};

// GET Academic Year By ID
const getAcademicYearByIdController = async (req, res) => {
  try {
    const academicYear = await getAcademicYearById(req.params.id);

    return res.status(200).json({
      success: true,
      data: academicYear,
    });
  } catch (error) {
    console.error("Get Academic Year By ID Error:", error);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Internal server error",
    });
  }
};

// UPDATE Academic Year
const updateAcademicYearController = async (req, res) => {
  try {
    const academicYear = await updateAcademicYear(req.params.id, req.body);

    return res.status(200).json({
      success: true,
      message: "Academic year updated successfully",
      data: academicYear,
    });
  } catch (error) {
    console.error("Update Academic Year Error:", error);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Internal server error",
    });
  }
};

module.exports = {
  createAcademicYearController,
  getAllAcademicYearsController,
  getAcademicYearByIdController,
  updateAcademicYearController,
};
