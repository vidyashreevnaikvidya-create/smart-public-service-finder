const Review = require("../models/Review");

// GET /api/reviews/:placeKey
const getReviews = async (req, res) => {
  try {
    const { placeKey } = req.params;
    const reviews = await Review.find({
      placeKey: decodeURIComponent(placeKey),
    }).sort({ createdAt: -1 });

    // Calculate average rating
    const avg =
      reviews.length > 0
        ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
        : null;

    res.json({
      success: true,
      reviews,
      averageRating: avg ? parseFloat(avg.toFixed(1)) : null,
      count: reviews.length,
    });
  } catch (err) {
    console.error("[getReviews]", err.message);
    res.status(500).json({ error: "Server error" });
  }
};

// POST /api/reviews
const addReview = async (req, res) => {
  try {
    const { placeKey, userId, userName, rating, comment } = req.body;
    if (!placeKey || !userId || !rating) {
      return res.status(400).json({ error: "placeKey, userId, rating required" });
    }
    if (rating < 1 || rating > 5) {
      return res.status(400).json({ error: "Rating must be between 1 and 5" });
    }

    const review = await Review.findOneAndUpdate(
      { placeKey, userId },
      { placeKey, userId, userName: userName || "Anonymous", rating, comment: comment || "" },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    res.status(201).json({ success: true, review });
  } catch (err) {
    console.error("[addReview]", err.message);
    res.status(500).json({ error: "Server error" });
  }
};

// DELETE /api/reviews/:id?userId=xxx
const deleteReview = async (req, res) => {
  try {
    const { userId } = req.query;
    const { id } = req.params;
    if (!userId) return res.status(400).json({ error: "userId required" });

    const review = await Review.findById(id);
    if (!review) return res.status(404).json({ error: "Review not found" });
    if (review.userId !== userId)
      return res.status(403).json({ error: "Not authorized" });

    await review.deleteOne();
    res.json({ success: true });
  } catch (err) {
    console.error("[deleteReview]", err.message);
    res.status(500).json({ error: "Server error" });
  }
};

module.exports = { getReviews, addReview, deleteReview };
