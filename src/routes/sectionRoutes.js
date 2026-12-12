const express = require("express");
const router = express.Router();

const { createSectionController } = require("../Controllers/sectionController");

// POST: Create Section
router.post("/sections", createSectionController);

module.exports = router;
module.exports = router;
