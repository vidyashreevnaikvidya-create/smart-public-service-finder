// Base URL for the Express backend.
// In dev, Vite proxy will forward /api → localhost:5000.
// In production, set VITE_API_URL in your .env
const BASE = import.meta.env.VITE_API_URL || "";

// ── Session user ID ───────────────────────────────────────────────────────────
// Generates a random ID per browser, persisted in localStorage.
// Replace with a real auth system for production.
function getUserId() {
  let id = localStorage.getItem("_userId");
  if (!id) {
    id = "user_" + Math.random().toString(36).slice(2, 11);
    localStorage.setItem("_userId", id);
  }
  return id;
}

export const userId = getUserId();

// ── Favorites ─────────────────────────────────────────────────────────────────

export async function apiFetchFavorites() {
  try {
    const res = await fetch(`${BASE}/api/favorites?userId=${userId}`);
    if (!res.ok) throw new Error(res.statusText);
    const data = await res.json();
    return data.favorites || [];
  } catch (err) {
    console.warn("[apiFetchFavorites] backend unavailable, using localStorage");
    return null; // caller falls back to localStorage
  }
}

export async function apiAddFavorite(place, serviceType) {
  try {
    const body = {
      userId,
      placeKey: place._placeKey || `${place.type ?? "x"}-${place.id}` || `${place.lat}-${place.lon}`,
      serviceType,
      name: place.tags?.name || "Unnamed Place",
      lat: place._coords?.[0] ?? place.lat,
      lon: place._coords?.[1] ?? place.lon,
      tags: place.tags || {},
    };
    const res = await fetch(`${BASE}/api/favorites`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok && res.status !== 409) throw new Error(res.statusText);
    return true;
  } catch (err) {
    console.warn("[apiAddFavorite] backend unavailable:", err.message);
    return false;
  }
}

export async function apiRemoveFavorite(placeKey) {
  try {
    const res = await fetch(
      `${BASE}/api/favorites/${encodeURIComponent(placeKey)}?userId=${userId}`,
      { method: "DELETE" }
    );
    if (!res.ok) throw new Error(res.statusText);
    return true;
  } catch (err) {
    console.warn("[apiRemoveFavorite] backend unavailable:", err.message);
    return false;
  }
}

// ── Reviews ───────────────────────────────────────────────────────────────────

export async function apiFetchReviews(placeKey) {
  try {
    const res = await fetch(`${BASE}/api/reviews/${encodeURIComponent(placeKey)}`);
    if (!res.ok) throw new Error(res.statusText);
    return await res.json(); // { reviews, averageRating, count }
  } catch (err) {
    console.warn("[apiFetchReviews] backend unavailable:", err.message);
    return null;
  }
}

export async function apiAddReview({ placeKey, rating, comment, userName }) {
  try {
    const res = await fetch(`${BASE}/api/reviews`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ placeKey, userId, userName, rating, comment }),
    });
    if (!res.ok) throw new Error(res.statusText);
    return await res.json();
  } catch (err) {
    console.warn("[apiAddReview] backend unavailable:", err.message);
    return null;
  }
}

export async function apiDeleteReview(reviewId) {
  try {
    const res = await fetch(`${BASE}/api/reviews/${reviewId}?userId=${userId}`, {
      method: "DELETE",
    });
    if (!res.ok) throw new Error(res.statusText);
    return true;
  } catch (err) {
    console.warn("[apiDeleteReview] backend unavailable:", err.message);
    return false;
  }
}
