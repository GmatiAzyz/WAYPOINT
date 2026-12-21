const ContactEvent = require("../models/ContactEvent");
const Listing = require("../models/Listing");

// POST /api/listings/:id/contact   (login required)
// body: { "method": "whatsapp" | "call" }
const logContact = async (req, res) => {
  try {
    const { method } = req.body;
    if (!["whatsapp", "call"].includes(method)) {
      return res
        .status(400)
        .json({ message: "method must be whatsapp or call" });
    }

    const listing = await Listing.findById(req.params.id).populate(
      "provider",
      "+tel status",
    );
   if (
     !listing ||
     !listing.provider ||
     listing.status !== "active" ||
     listing.provider.status !== "active"
   ) {
     return res.status(404).json({ message: "Listing not found" });
   }

    const tel = listing.provider.tel;

    // the owner can see their own number, but it must not inflate stats
    if (listing.provider._id.toString() === req.user._id.toString()) {
      return res.json({ counted: false, tel });
    }

    // anti-spam: one counted event per customer + listing + method per hour
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    const recent = await ContactEvent.findOne({
      listing: listing._id,
      customer: req.user._id,
      method,
      createdAt: { $gte: oneHourAgo },
    });
    if (recent) {
      return res.json({ counted: false, tel });
    }

    await ContactEvent.create({
      listing: listing._id,
      provider: listing.provider._id, // from the DB, never from the client
      customer: req.user._id, // from the token
      method,
    });

    res.status(201).json({ counted: true, tel });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({ message: "Invalid listing id" });
    }
    res.status(500).json({ message: error.message });
  }
};

// GET /api/contact-stats   (provider: own stats)
const getMyStats = async (req, res) => {
  try {
    const byListing = await ContactEvent.aggregate([
      { $match: { provider: req.user._id } },
      {
        $group: {
          _id: { listing: "$listing", method: "$method" },
          count: { $sum: 1 },
        },
      },
    ]);
    const total = await ContactEvent.countDocuments({ provider: req.user._id });
    res.json({ total, byListing });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { logContact, getMyStats };
