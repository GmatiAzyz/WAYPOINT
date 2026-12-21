const mongoose = require("mongoose");

const tripSchema = new mongoose.Schema(
  {
    listing: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Listing",
      required: true,
    },

    provider: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    serviceType: {
      type: String,
      enum: ["ride", "delivery"],
      required: true,
    },

    status: {
      type: String,
      enum: ["reported", "completed", "disputed"],
      default: "reported",
    },

    completedAt: {
      type: Date,
    },
    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    confirmedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    confirmedAt: {
      type: Date,
    },

    disputedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  { timestamps: true },
);

tripSchema.index({ provider: 1, status: 1 });
tripSchema.index({ customer: 1, status: 1 });
tripSchema.index({ listing: 1, customer: 1 }, { unique: true });

module.exports = mongoose.model("Trip", tripSchema);
