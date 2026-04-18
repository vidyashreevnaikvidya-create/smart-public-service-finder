/**
 * Robustly extracts [lat, lon] from an Overpass API element.
 * Handles: node (direct), way/relation (center), fallback.
 * Returns null if coordinates are missing or invalid.
 */
export function extractCoords(place) {
  let lat, lon;

  if (place.type === "node") {
    lat = place.lat;
    lon = place.lon;
  } else if (place.type === "way" || place.type === "relation") {
    // Requires "out center tags" in the Overpass query
    lat = place.center?.lat;
    lon = place.center?.lon;
  } else {
    // Unknown type or Nominatim fallback — try both
    lat = place.lat ?? place.center?.lat;
    lon = place.lon ?? place.center?.lon;
  }

  lat = parseFloat(lat);
  lon = parseFloat(lon);

  if (
    isNaN(lat) ||
    isNaN(lon) ||
    lat < -90 ||
    lat > 90 ||
    lon < -180 ||
    lon > 180 ||
    (lat === 0 && lon === 0)
  ) {
    return null;
  }

  return [lat, lon];
}

/**
 * Haversine formula: distance in km between two [lat,lon] points.
 */
export function getDistance([lat1, lon1], [lat2, lon2]) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/**
 * Format distance for display.
 */
export function formatDistance(km) {
  if (km < 1) return `${Math.round(km * 1000)} m`;
  return `${km.toFixed(1)} km`;
}

/**
 * Unique stable ID for a place.
 */
export function placeId(place) {
  return place.id
    ? `${place.type ?? "x"}-${place.id}`
    : `${place.lat}-${place.lon}`;
}
