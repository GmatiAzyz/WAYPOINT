const express = require("express");
const router = express.Router();

const { logContact } = require("../controllers/ContactEventControllers");
const {
  getListings,
  getListing,
  getMyListings,
  addListing,
  updateListing,
  deleteListing,
} = require("../controllers/ListingControllers");

const { protect, authorize } = require("../middleware/Auth");

router.get("/", getListings); // public: anyone can search
router.get("/my", protect, authorize("provider"), getMyListings); // current provider's listings
router.get("/:id", getListing); // public
router.post("/", protect, authorize("provider"), addListing); // providers only
router.put("/:id", protect, authorize("provider", "admin"), updateListing);
router.delete("/:id", protect, authorize("provider", "admin"), deleteListing);
router.post("/:id/contact", protect, logContact);


module.exports = router;
