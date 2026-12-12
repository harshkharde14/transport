const {
  createAdmissionApplicationService,
  getAllAdmissionApplicationsService,
  updateAdmissionApplicationService,
} = require("../Services/admissionApplicationService");

// =====================================
// CREATE ADMISSION APPLICATION
// =====================================

const createAdmissionApplicationController = async (req, res) => {
  try {
    const { school_id, parent_id, admission } = req.body;

    const application = await createAdmissionApplicationService({
      school_id,
      parent_id,
      admission,
    });

    return res.status(201).json({
      success: true,
      message: "Admission application submitted successfully",
      data: application,
    });
  } catch (error) {
    console.error("Create Admission Application Error:", error);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Internal server error",
    });
  }
};

// =====================================
// GET ALL ADMISSION APPLICATIONS
// =====================================

const getAllAdmissionApplicationsController = async (req, res) => {
  try {
    const result = await getAllAdmissionApplicationsService({
      school_id: req.query.school_id,
      page: req.query.page || 1,
      limit: req.query.limit || 10,
      status: req.query.status,
    });

    return res.status(200).json({
      success: true,
      message: "Admission applications fetched successfully",
      data: result,
    });
  } catch (error) {
    console.error("Get Admission Applications Error:", error);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Internal server error",
    });
  }
};

// =====================================
// UPDATE ADMISSION APPLICATION
// =====================================

const updateAdmissionApplicationController = async (req, res) => {
  try {
    const { school_id, reviewed_by, status } = req.body;
    const { application_id } = req.params;

    const application = await updateAdmissionApplicationService({
      school_id,
      application_id,
      status,
      reviewed_by,
    });

    return res.status(200).json({
      success: true,
      message: "Admission application updated successfully",
      data: application,
    });
  } catch (error) {
    console.error("Update Admission Application Error:", error);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Internal server error",
    });
  }
};

// =====================================
// EXPORT CONTROLLERS
// =====================================

module.exports = {
  createAdmissionApplicationController,
  getAllAdmissionApplicationsController,
  updateAdmissionApplicationController,
};
