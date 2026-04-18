const Favorite = require("../models/Favorite");

// GET /api/favorites?userId=xxx
const getFavorites = async (req, res) => {
  try {
    const { userId } = req.query;
    if (!userId) return res.status(400).json({ error: "userId is required" });

    const favorites = await Favorite.find({ userId }).sort({ savedAt: -1 });
    res.json({ success: true, favorites });
  } catch (err) {
    console.error("[getFavorites]", err.message);
    res.status(500).json({ error: "Server error" });
  }
};

// POST /api/favorites
const addFavorite = async (req, res) => {
  try {
    const { userId, placeKey, serviceType, name, lat, lon, tags } = req.body;
    if (!userId || !placeKey || !serviceType) {
      return res.status(400).json({ error: "userId, placeKey, serviceType required" });
    }

    const favorite = await Favorite.findOneAndUpdate(
      { userId, placeKey },
      { userId, placeKey, serviceType, name, lat, lon, tags, savedAt: new Date() },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    res.status(201).json({ success: true, favorite });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ error: "Already saved" });
    }
    console.error("[addFavorite]", err.message);
    res.status(500).json({ error: "Server error" });
  }
};

// DELETE /api/favorites/:placeKey?userId=xxx
const removeFavorite = async (req, res) => {
  try {
    const { userId } = req.query;
    const { placeKey } = req.params;
    if (!userId) return res.status(400).json({ error: "userId is required" });

    await Favorite.findOneAndDelete({ userId, placeKey: decodeURIComponent(placeKey) });
    res.json({ success: true });
  } catch (err) {
    console.error("[removeFavorite]", err.message);
    res.status(500).json({ error: "Server error" });
  }
};

module.exports = { getFavorites, addFavorite, removeFavorite };
