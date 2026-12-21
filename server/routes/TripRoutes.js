const express = require("express");
const router = express.Router();

const {
  reportTrip,
  confirmTrip,
  disputeTrip,
} = require("../controllers/TripController");

const { protect, authorize } = require("../middleware/Auth");

// All trip actions require an authenticated provider or customer.
router.use(protect);
router.use(authorize("provider", "customer"));

// Report a transaction as completed.
router.post("/report", reportTrip);

// The other participant confirms completion.
router.patch("/:id/confirm", confirmTrip);

// The other participant disputes completion.
router.patch("/:id/dispute", disputeTrip);

module.exports = router;
