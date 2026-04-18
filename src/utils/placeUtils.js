/**
 * Generates a deterministic mock rating (3.5–5.0) for a place.
 * Uses the place ID as a seed so the same place always gets the same rating.
 * This is clearly labeled as mock data in the UI.
 */
export function getMockRating(place) {
  const seed = String(place.id || `${place.lat}${place.lon}`)
    .split("")
    .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  // Map seed to range [3.5, 5.0] in 0.1 steps → 16 possible values
  const steps = seed % 16;
  return parseFloat((3.5 + steps * 0.1).toFixed(1));
}

/**
 * Returns star string like "★★★★☆" from a numeric rating.
 */
export function starsFromRating(rating) {
  const full = Math.floor(rating);
  const half = rating - full >= 0.5 ? 1 : 0;
  const empty = 5 - full - half;
  return "★".repeat(full) + (half ? "½" : "") + "☆".repeat(empty);
}

/**
 * Parse opening_hours string and guess if open now.
 * Returns: "open" | "closed" | "unknown"
 *
 * Supports basic patterns like:
 *   "Mo-Fr 08:00-20:00"
 *   "24/7"
 *   "Mo-Su 09:00-22:00"
 */
export function getOpenStatus(openingHours) {
  if (!openingHours) return "unknown";

  const raw = openingHours.trim().toLowerCase();

  if (raw === "24/7" || raw === "open 24 hours") return "open";
  if (raw.includes("closed")) return "closed";

  try {
    const now = new Date();
    const dayNames = ["su", "mo", "tu", "we", "th", "fr", "sa"];
    const todayIdx = now.getDay(); // 0=Sun
    const todayKey = dayNames[todayIdx];

    // Match patterns like "Mo-Fr 08:00-20:00" or "Mo-Su 09:00-21:00"
    const rangeMatch = raw.match(
      /([a-z]{2})(?:-([a-z]{2}))?\s+(\d{1,2}:\d{2})-(\d{1,2}:\d{2})/
    );
    if (!rangeMatch) return "unknown";

    const [, startDay, endDay, openTime, closeTime] = rangeMatch;
    const startIdx = dayNames.indexOf(startDay);
    const endIdx = endDay ? dayNames.indexOf(endDay) : startIdx;

    // Check day range (wrapping not supported for simplicity)
    let inDayRange = false;
    if (startIdx <= endIdx) {
      inDayRange = todayIdx >= startIdx && todayIdx <= endIdx;
    } else {
      // wraps around week (e.g. Fr-Mo)
      inDayRange = todayIdx >= startIdx || todayIdx <= endIdx;
    }
    if (!inDayRange) return "closed";

    // Check time range
    const [openH, openM] = openTime.split(":").map(Number);
    const [closeH, closeM] = closeTime.split(":").map(Number);
    const nowMins = now.getHours() * 60 + now.getMinutes();
    const openMins = openH * 60 + openM;
    const closeMins = closeH * 60 + closeM;

    return nowMins >= openMins && nowMins < closeMins ? "open" : "closed";
  } catch {
    return "unknown";
  }
}
