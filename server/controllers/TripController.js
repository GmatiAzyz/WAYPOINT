const mongoose = require("mongoose");
const Trip = require("../models/Trip");
const Listing = require("../models/Listing");
const ContactEvent = require("../models/ContactEvent");
const User = require("../models/User");

// POST /api/trips/report
const reportTrip = async (req, res) => {
  try {
    const { listingId, customerId } = req.body;

    if (!mongoose.isValidObjectId(listingId)) {
      return res.status(400).json({ message: "Invalid listing ID" });
    }

    const listing = await Listing.findById(listingId);

    if (!listing) {
      return res.status(404).json({ message: "Listing not found" });
    }

    const providerId = listing.provider.toString();
    const userId = req.user._id.toString();

    let customer;

    if (userId === providerId) {
      // Provider reports a transaction with a customer
      if (!mongoose.isValidObjectId(customerId)) {
        return res.status(400).json({
          message: "A valid customer ID is required",
        });
      }

      customer = customerId;
    } else {
      // Customer reports their own transaction
      customer = req.user._id;
    }

    if (customer.toString() === providerId) {
      return res.status(400).json({
        message: "Provider cannot be their own customer",
      });
    }

    // Only the provider or the customer can report
    if (userId !== providerId && userId !== customer.toString()) {
      return res.status(403).json({
        message: "You are not a participant in this transaction",
      });
    }

    // Verify that the two participants interacted through WAYPOINT
    const contact = await ContactEvent.findOne({
      listing: listing._id,
      provider: listing.provider,
      customer,
    });

    if (!contact) {
      return res.status(403).json({
        message: "No contact record exists for this transaction",
      });
    }

    // Prevent duplicate reports for the same listing/customer
    const existingTrip = await Trip.findOne({
      listing: listing._id,
      customer,
    });

    if (existingTrip) {
      return res.status(409).json({
        message: "A trip report already exists for this listing",
      });
    }

    const trip = await Trip.create({
      listing: listing._id,
      provider: listing.provider,
      customer,
      serviceType: listing.serviceType,
      reportedBy: req.user._id,
    });

    res.status(201).json(trip);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "A trip report already exists",
      });
    }

    res.status(500).json({ message: error.message });
  }
};

// PATCH /api/trips/:id/confirm
const confirmTrip = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid trip ID" });
    }

    const userId = req.user._id;

    // Only the other participant can confirm the report
    const trip = await Trip.findOneAndUpdate(
      {
        _id: req.params.id,
        status: "reported",
        reportedBy: { $ne: userId },
        $or: [{ provider: userId }, { customer: userId }],
      },
      {
        $set: {
          status: "completed",
          confirmedBy: userId,
          confirmedAt: new Date(),
          completedAt: new Date(),
        },
      },
      {
        returnDocument: "after",
        runValidators: true,
      },
    );

    if (!trip) {
      return res.status(409).json({
        message:
          "Trip cannot be confirmed. It may not exist, may already be resolved, or you may not be the other participant.",
      });
    }

    // Increment exactly once after the reported -> completed transition
    await User.updateOne(
      { _id: trip.provider },
      { $inc: { completedTrips: 1 } },
    );

    res.json({
      message: "Trip confirmed successfully",
      trip,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PATCH /api/trips/:id/dispute
const disputeTrip = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid trip ID" });
    }

    const userId = req.user._id;

    const trip = await Trip.findOneAndUpdate(
      {
        _id: req.params.id,
        status: "reported",
        reportedBy: { $ne: userId },
        $or: [{ provider: userId }, { customer: userId }],
      },
      {
        $set: {
          status: "disputed",
          disputedBy: userId,
        },
      },
      {
        returnDocument: "after",
        runValidators: true,
      },
    );

    if (!trip) {
      return res.status(409).json({
        message:
          "Trip cannot be disputed. It may not exist, may already be resolved, or you may not be the other participant.",
      });
    }

    res.json({
      message: "Trip disputed successfully",
      trip,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  reportTrip,
  confirmTrip,
  disputeTrip,
};
