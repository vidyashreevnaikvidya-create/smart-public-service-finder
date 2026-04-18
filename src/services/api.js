// Overpass amenity mapping
const AMENITY_MAP = {
  hospital: "hospital|clinic|doctors",
  restaurant: "restaurant|cafe|fast_food|food_court",
  atm: "atm|bank",
  police: "police|fire_station",
};

// Radius options in meters
export const RADIUS_OPTIONS = [
  { label: "500 m", value: 500 },
  { label: "1 km", value: 1000 },
  { label: "2 km", value: 2000 },
  { label: "5 km", value: 5000 },
];

let activeRequestId = 0;

/**
 * Fetch nearby places using Overpass API.
 * Falls back to Nominatim if Overpass returns empty or errors.
 *
 * @param {[number, number]} coords - [lat, lon]
 * @param {string} serviceType - one of: hospital, restaurant, atm, police
 * @param {number} radius - search radius in meters
 * @returns {Promise<Array>} - array of place objects
 */
export async function fetchNearbyPlaces(coords, serviceType, radius = 2000) {
  const requestId = ++activeRequestId;
  const [lat, lon] = coords;
  const amenityPattern = AMENITY_MAP[serviceType] || serviceType;

  const query = `
    [out:json][timeout:25];
    (
      node["amenity"~"${amenityPattern}"](around:${radius},${lat},${lon});
      way["amenity"~"${amenityPattern}"](around:${radius},${lat},${lon});
      relation["amenity"~"${amenityPattern}"](around:${radius},${lat},${lon});
    );
    out center tags;
  `.trim();

  const url =
    "https://overpass-api.de/api/interpreter?data=" +
    encodeURIComponent(query);

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);

  try {
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timeout);

    // Check if this request is still the latest
    if (requestId !== activeRequestId) return null; // stale

    if (!res.ok) throw new Error(`Overpass HTTP ${res.status}`);

    const data = await res.json();
    const elements = data.elements || [];

    if (elements.length > 0) return elements;

    // Overpass returned empty → try Nominatim fallback
    return await nominatimFallback(serviceType, lat, lon);
  } catch (err) {
    clearTimeout(timeout);
    if (requestId !== activeRequestId) return null;
    console.warn("[fetchNearbyPlaces] Overpass failed:", err.message);
    return await nominatimFallback(serviceType, lat, lon);
  }
}

/**
 * Nominatim fallback: searches near the user location.
 */
async function nominatimFallback(serviceType, lat, lon) {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?` +
        new URLSearchParams({
          format: "json",
          q: serviceType,
          limit: "15",
          viewbox: `${lon - 0.05},${lat + 0.05},${lon + 0.05},${lat - 0.05}`,
          bounded: "1",
        }),
      { headers: { "Accept-Language": "en" } }
    );

    const data = await res.json();

    return data.map((p) => ({
      type: "node",
      id: p.place_id,
      lat: parseFloat(p.lat),
      lon: parseFloat(p.lon),
      tags: {
        name: p.display_name.split(",")[0],
        amenity: serviceType,
      },
    }));
  } catch (err) {
    console.warn("[nominatimFallback] also failed:", err.message);
    return [];
  }
}

/**
 * Reverse geocode [lat, lon] to address object.
 */
export async function reverseGeocode(lat, lon) {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`,
      { headers: { "Accept-Language": "en" } }
    );
    const data = await res.json();
    const a = data.address || {};
    return {
      road: a.road || a.pedestrian || "",
      area: a.suburb || a.neighbourhood || a.quarter || "",
      city: a.city || a.town || a.village || "",
      state: a.state || "",
      country: a.country || "",
      full: data.display_name || "",
    };
  } catch {
    return {};
  }
}

/**
 * Forward geocode a text query to [lat, lon].
 */
export async function geocodeSearch(query) {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=5`,
      { headers: { "Accept-Language": "en" } }
    );
    const data = await res.json();
    return data.map((p) => ({
      lat: parseFloat(p.lat),
      lon: parseFloat(p.lon),
      label: p.display_name,
    }));
  } catch {
    return [];
  }
}
