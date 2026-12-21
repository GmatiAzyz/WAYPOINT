const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    userName: { type: String, required: true, unique: true, trim: true },
    city: { type: String, trim: true },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    dateOfBirth: { type: Date, required: true },

    tel: {
      type: String,
      required: true,
      trim: true,
      match: [/^\+216\d{8}$/, "Phone must be like +21650123456"],
      select: false,
    },

    password: {
      type: String,
      required: true,
      select: false,
      minlength: 8,
    },

    role: {
      type: String,
      enum: ["provider", "customer", "admin"],
      default: "customer",
    },

    status: {
      type: String,
      enum: ["active", "suspended"],
      default: "active",
    },

    providerType: {
      type: String,
      enum: ["driver", "courier", "company"],
    },

    verificationStatus: {
      type: String,
      enum: ["unverified", "verified"],
      default: "unverified",
    },

    subscription: {
      trialStartedAt: { type: Date },
      trialEndsAt: { type: Date },
      paidUntil: { type: Date },
    },

    vehicleType: {
      type: String,
      enum: ["Car", "Bike", "Van"],
    },

    vehicle: {
      type: String,
      trim: true,
      maxlength: 100,
    },

    // Provider statistics
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },

    totalReviews: {
      type: Number,
      default: 0,
      min: 0,
    },

    completedTrips: {
      type: Number,
      default: 0,
      min: 0,
    },
    profilePicture: {
      type: String,
      default: "",
    },

    description: {
      type: String,
      trim: true,
      maxlength: 300,
    },

    businessName: {
      type: String,
      trim: true,
      maxlength: 100,
    },
  },
  { timestamps: true },
);

userSchema.methods.subscriptionState = function () {
  const now = new Date();
  const s = this.subscription || {};

  if (s.paidUntil && s.paidUntil > now) return "active";
  if (s.trialEndsAt && s.trialEndsAt > now) return "trial";
  if (s.trialStartedAt) return "expired";

  return "none";
};

userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;

  this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods.matchPassword = function (plainPassword) {
  return bcrypt.compare(plainPassword, this.password);
};

module.exports = mongoose.model("User", userSchema);
