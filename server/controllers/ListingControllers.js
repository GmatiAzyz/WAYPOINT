const Listing = require("../models/Listing");
const User = require("../models/User");

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const LISTING_FIELDS = [
  "serviceType",
  "origin",
  "destination",
  "departureDate",
  "departureTime",
  "price",
  "availableSeats",
  "maxWeightKg",
  "availableCapacity",
  "duration",
  "originCoordinates",
  "destinationCoordinates",
  "geometry",
  "notes",
];

const pickListingFields = (body) => {
  return Object.fromEntries(
    Object.entries(body).filter(([key]) => LISTING_FIELDS.includes(key)),
  );
};

// GET /api/listings?origin=Tunis&destination=Sousse&date=2026-11-15&serviceType=ride
const getListings = async (req, res) => {
  try {
    const { origin, destination, date, serviceType } = req.query;
    const filter = { status: "active" };
    const now = new Date();
    const providers = await User.find({
      status: "active",
      $or: [
        { "subscription.trialEndsAt": { $gt: now } },
        { "subscription.paidUntil": { $gt: now } },
      ],
    }).select("_id");
    filter.provider = { $in: providers.map((p) => p._id) };

    if (serviceType) {
      if (!["ride", "delivery"].includes(serviceType)) {
        return res.status(400).json({ message: "Invalid serviceType" });
      }
      filter.serviceType = serviceType;
    }

    if (origin) {
      filter.origin = new RegExp(`^${escapeRegex(origin.trim())}$`, "i");
    }
    if (destination) {
      filter.destination = new RegExp(
        `^${escapeRegex(destination.trim())}$`,
        "i",
      );
    }

    if (date) {
      const start = new Date(date);
      if (isNaN(start.getTime())) {
        return res
          .status(400)
          .json({ message: "Invalid date, use YYYY-MM-DD" });
      }
      const end = new Date(start);
      end.setUTCDate(end.getUTCDate() + 1);
      filter.departureDate = { $gte: start, $lt: end };
    } else {
      const today = new Date();
      today.setUTCHours(0, 0, 0, 0);
      filter.departureDate = { $gte: today };
    }

    const listings = await Listing.find(filter)
      .populate(
        "provider",
        "firstName lastName providerType verificationStatus rating totalReviews completedTrips vehicle vehicleType",
      )
      .sort({ departureDate: 1, departureTime: 1 });

    res.json(listings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/listings/my (provider only - get current provider's listings)
const getMyListings = async (req, res) => {
  try {
    const listings = await Listing.find({
      provider: req.user._id,
    })
      .populate(
        "provider",
        "firstName lastName providerType verificationStatus rating totalReviews completedTrips vehicle vehicleType",
      )
      .sort({ departureDate: 1, departureTime: 1 });

    res.json(listings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/listings/:id
const getListing = async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id).populate(
      "provider",
      "firstName lastName providerType verificationStatus rating totalReviews completedTrips vehicle vehicleType",
    );
    if (!listing) {
      return res.status(404).json({ message: "Listing not found" });
    }
    if (!listing.provider) {
      return res.status(404).json({ message: "Listing not found" });
    }
    const now = new Date();
    const visible = await User.exists({
      _id: listing.provider._id,
      status: "active",
      $or: [
        { "subscription.trialEndsAt": { $gt: now } },
        { "subscription.paidUntil": { $gt: now } },
      ],
    });
    if (!visible) {
      return res.status(404).json({ message: "Listing not found" });
    }
    res.json(listing);
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({ message: "Invalid listing id" });
    }
    res.status(500).json({ message: error.message });
  }
};

// POST /api/listings  (provider only)

const addListing = async (req, res) => {
  try {
    if (req.user.subscriptionState() === "expired") {
      return res.status(402).json({
        message: "Your trial has ended. Subscribe to publish listings.",
      });
    }

    const data = pickListingFields(req.body);

    const newListing = await Listing.create({
      ...data,
      provider: req.user._id,
    });

    if (!req.user.subscription || !req.user.subscription.trialStartedAt) {
      const now = new Date();

      req.user.subscription = req.user.subscription || {};
      req.user.subscription.trialStartedAt = now;
      req.user.subscription.trialEndsAt = new Date(
        now.getTime() + 30 * 24 * 60 * 60 * 1000,
      );

      req.user.markModified("subscription");
      await req.user.save();
    }

    await newListing.populate(
      "provider",
      "firstName lastName providerType verificationStatus rating totalReviews completedTrips vehicle vehicleType",
    );

    res.status(201).json(newListing);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// PUT /api/listings/:id  (owner or admin)

const updateListing = async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);

    if (!listing) {
      return res.status(404).json({ message: "Listing not found" });
    }

    const isOwner = listing.provider.toString() === req.user._id.toString();

    if (!isOwner && req.user.role !== "admin") {
      return res.status(403).json({
        message: "Not allowed to edit this listing",
      });
    }

    const updates = pickListingFields(req.body);

    // Owners can pause, reactivate, or mark a listing as full.
    // Expiration remains controlled by backend logic.
    if (
      req.body.status &&
      ["active", "paused", "full"].includes(req.body.status)
    ) {
      updates.status = req.body.status;
    }

    listing.set(updates);
    await listing.save();

    await listing.populate(
      "provider",
      "firstName lastName providerType verificationStatus",
    );

    res.json(listing);
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({ message: "Invalid listing id" });
    }

    res.status(400).json({ message: error.message });
  }
};

// DELETE /api/listings/:id  (owner or admin)
const deleteListing = async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);
    if (!listing) {
      return res.status(404).json({ message: "Listing not found" });
    }

    const isOwner = listing.provider.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== "admin") {
      return res
        .status(403)
        .json({ message: "Not allowed to delete this listing" });
    }

    await listing.deleteOne();
    res.json({ message: "Listing deleted" });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({ message: "Invalid listing id" });
    }
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getListings,
  getListing,
  getMyListings,
  addListing,
  updateListing,
  deleteListing,
};
