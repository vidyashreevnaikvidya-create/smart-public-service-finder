const mongoose = require("mongoose");

const favoriteSchema = new mongoose.Schema(
  {
    // We use a userId to scope favorites per browser session.
    // In a real app this would be an auth token or user account ID.
    userId: {
      type: String,
      required: true,
      index: true,
    },
    // Stable OSM identifier: "node-12345" or "lat-lon" fallback
    placeKey: {
      type: String,
      required: true,
    },
    serviceType: {
      type: String,
      enum: ["hospital", "restaurant", "atm", "police"],
      required: true,
    },
    name: { type: String, default: "Unnamed Place" },
    lat: { type: Number },
    lon: { type: Number },
    // Store the full tags object for the details page
    tags: { type: mongoose.Schema.Types.Mixed, default: {} },
    savedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// Compound unique index — one entry per user per place
favoriteSchema.index({ userId: 1, placeKey: 1 }, { unique: true });

module.exports = mongoose.model("Favorite", favoriteSchema);
