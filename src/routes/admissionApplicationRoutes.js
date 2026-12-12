const express = require("express");

const router = express.Router();

const {
  createAdmissionApplicationController,
  getAllAdmissionApplicationsController,
  updateAdmissionApplicationController,
} = require("../Controllers/admissionApplicationController");

router.post("/admission-applications", createAdmissionApplicationController);

router.get("/admission-applications", getAllAdmissionApplicationsController);

router.patch(
  "/admission-applications/:application_id",
  updateAdmissionApplicationController,
);
module.exports = router;
