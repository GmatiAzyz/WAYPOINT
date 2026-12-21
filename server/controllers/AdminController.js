const User = require("../models/User");
const Listing = require("../models/Listing");
const ContactEvent = require("../models/ContactEvent");

// GET /api/admin/stats
const getStats = async (req, res) => {
  try {
    const [
      customers,
      providers,
      suspended,
      activeListings,
      totalListings,
      whatsappClicks,
      callClicks,
    ] = await Promise.all([
      User.countDocuments({ role: "customer" }),
      User.countDocuments({ role: "provider" }),
      User.countDocuments({ status: "suspended" }),
      Listing.countDocuments({ status: "active" }),
      Listing.countDocuments(),
      ContactEvent.countDocuments({ method: "whatsapp" }),
      ContactEvent.countDocuments({ method: "call" }),
    ]);

    res.json({
      users: { customers, providers, suspended },
      listings: { active: activeListings, total: totalListings },
      contacts: {
        whatsapp: whatsappClicks,
        call: callClicks,
        total: whatsappClicks + callClicks,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/admin/listings?status=active&serviceType=ride
const getAllListings = async (req, res) => {
  try {
    const { status, serviceType } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (serviceType) filter.serviceType = serviceType;

    const listings = await Listing.find(filter)
      .populate("provider", "firstName lastName tel status verificationStatus")
      .sort({ createdAt: -1 });
    res.json(listings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE /api/admin/listings/:id
const removeListing = async (req, res) => {
  try {
    const listing = await Listing.findByIdAndDelete(req.params.id);
    if (!listing) {
      return res.status(404).json({ message: "Listing not found" });
    }
    res.json({ message: "Listing removed" });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({ message: "Invalid listing id" });
    }
    res.status(500).json({ message: error.message });
  }
};

// PUT /api/admin/users/:id/verify   body: { "verified": true | false }
const verifyProvider = async (req, res) => {
  try {
    const { verified } = req.body || {};
    if (typeof verified !== "boolean") {
      return res
        .status(400)
        .json({ message: "verified must be true or false" });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    if (user.role !== "provider") {
      return res
        .status(400)
        .json({ message: "Only providers can be verified" });
    }

    user.verificationStatus = verified ? "verified" : "unverified";
    await user.save();
    res.json({ _id: user._id, verificationStatus: user.verificationStatus });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({ message: "Invalid user id" });
    }
    res.status(500).json({ message: error.message });
  }
};

// PUT /api/admin/users/:id/subscription   body: { "months": 1 }
const setSubscription = async (req, res) => {
  try {
    const { months } = req.body || {};
    if (!Number.isInteger(months) || months < 1 || months > 12) {
      return res
        .status(400)
        .json({ message: "months must be an integer from 1 to 12" });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    if (user.role !== "provider") {
      return res
        .status(400)
        .json({ message: "Only providers have subscriptions" });
    }

    // extend from the current end date if still paid, otherwise from now
    const now = new Date();
    const current = user.subscription && user.subscription.paidUntil;
    const start = current && current > now ? current : now;
    const paidUntil = new Date(start);
    paidUntil.setMonth(paidUntil.getMonth() + months);

    user.subscription.paidUntil = paidUntil;
    await user.save();

    res.json({ _id: user._id, state: user.subscriptionState(), paidUntil });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({ message: "Invalid user id" });
    }
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getStats,
  getAllListings,
  removeListing,
  verifyProvider,
  setSubscription,
};
