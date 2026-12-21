const mongoose = require("mongoose");

const sessionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    // SHA-256 hash of the refresh token
    tokenHash: {
      type: String,
      required: true,
      unique: true,
    },

    // Shared by tokens belonging to the same login session
    familyId: {
      type: String,
      required: true,
      index: true,
    },

    expiresAt: {
      type: Date,
      required: true,
    },

    revokedAt: {
      type: Date,
      default: null,
    },

    replacedByTokenHash: {
      type: String,
      default: null,
    },

    lastUsedAt: {
      type: Date,
      default: Date.now,
    },

    userAgent: {
      type: String,
      maxlength: 500,
    },

    ipAddress: {
      type: String,
    },
  },
  {
    timestamps: true,
  },
);

// MongoDB automatically deletes expired sessions eventually.
// Authentication must still check expiresAt explicitly.
sessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

sessionSchema.index({ user: 1, familyId: 1 });

module.exports = mongoose.model("Session", sessionSchema);
