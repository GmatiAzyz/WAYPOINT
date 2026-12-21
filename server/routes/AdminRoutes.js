const express = require("express");
const router = express.Router();
const {
  getStats,
  getAllListings,
  removeListing,
  verifyProvider,
  setSubscription,
} = require("../controllers/AdminController");
const { protect, authorize } = require("../middleware/Auth");

router.use(protect, authorize("admin"));


router.get("/stats", getStats);
router.get("/listings", getAllListings);
router.delete("/listings/:id", removeListing);
router.put("/users/:id/verify", verifyProvider);
router.put("/users/:id/subscription", setSubscription);

module.exports = router;
