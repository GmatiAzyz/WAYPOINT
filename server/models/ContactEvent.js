const mongoose = require("mongoose");

const contactEventSchema = new mongoose.Schema(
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
    method: { type: String, enum: ["whatsapp", "call"], required: true },
  },
  { timestamps: true },
);

contactEventSchema.index({ provider: 1, createdAt: -1 });
contactEventSchema.index({ listing: 1 });
contactEventSchema.index({ customer: 1, listing: 1, method: 1, createdAt: -1 });

module.exports = mongoose.model("ContactEvent", contactEventSchema);
