const express = require("express");
const router = express.Router();
const { getMyStats } = require("../controllers/ContactEventControllers");
const { protect, authorize } = require("../middleware/Auth");

router.get("/", protect, authorize("provider"), getMyStats);

module.exports = router;
