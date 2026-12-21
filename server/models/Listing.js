const mongoose = require("mongoose");

const coordinatesSchema = new mongoose.Schema(
  {
    lat: {
      type: Number,
      required: true,
      min: -90,
      max: 90,
    },
    lng: {
      type: Number,
      required: true,
      min: -180,
      max: 180,
    },
  },
  { _id: false },
);

const listingSchema = new mongoose.Schema(
  {
    provider: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    serviceType: {
      type: String,
      enum: ["ride", "delivery"],
      required: true,
    },

    origin: { type: String, required: true, trim: true },
    destination: { type: String, required: true, trim: true },

    departureDate: { type: Date, required: true },

    departureTime: {
      type: String,
      required: true,
      match: [/^([01]\d|2[0-3]):[0-5]\d$/, "Time must be like 08:00"],
    },

    price: { type: Number, required: true, min: 0 },

    // Ride only
    availableSeats: {
      type: Number,
      min: 0,
      required: function () {
        return this.serviceType === "ride";
      },
    },

    // Delivery only
    maxWeightKg: {
      type: Number,
      min: 0,
      required: function () {
        return this.serviceType === "delivery";
      },
    },

    availableCapacity: {
      type: Number,
      min: 0,
      required: function () {
        return this.serviceType === "delivery";
      },
    },

    // Estimated duration in minutes
    duration: {
      type: Number,
      min: 1,
    },

    // Coordinates use latitude and longitude
    originCoordinates: coordinatesSchema,
    destinationCoordinates: coordinatesSchema,

    // GeoJSON uses [longitude, latitude]
    geometry: {
      type: {
        type: String,
        enum: ["LineString"],
      },
      coordinates: {
        type: [[Number]],
        default: undefined,
      },
    },

    notes: {
      type: String,
      trim: true,
      maxlength: 500,
    },

    status: {
      type: String,
      enum: ["active", "paused", "full", "expired"],
      default: "active",
    },
  },
  { timestamps: true },
);

listingSchema.index({
  origin: 1,
  destination: 1,
  departureDate: 1,
});

module.exports = mongoose.model("Listing", listingSchema);
