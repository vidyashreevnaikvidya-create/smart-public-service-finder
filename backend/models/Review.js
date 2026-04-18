const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema(
  {
    placeKey: {
      type: String,
      required: true,
      index: true,
    },
    userId: { type: String, required: true },
    userName: { type: String, default: "Anonymous" },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    comment: {
      type: String,
      maxlength: 500,
      default: "",
    },
  },
  { timestamps: true }
);

// One review per user per place
reviewSchema.index({ placeKey: 1, userId: 1 }, { unique: true });

module.exports = mongoose.model("Review", reviewSchema);
