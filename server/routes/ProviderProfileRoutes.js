const express = require("express");
const router = express.Router();

const { protect, authorize } = require("../middleware/Auth");

const {
  getProviderProfile,
  updateProviderProfile,
} = require("../controllers/ProviderProfileController");

router.use(protect, authorize("provider"));

router.get("/profile", getProviderProfile);
router.put("/profile", updateProviderProfile);

module.exports = router;
