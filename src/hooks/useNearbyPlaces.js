import { useState, useCallback } from "react";
import { fetchNearbyPlaces } from "../services/api";
import { extractCoords, getDistance } from "../utils/geo";
import { getOpenStatus } from "../utils/placeUtils";

export function useNearbyPlaces() {
  const [places, setPlaces] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeType, setActiveType] = useState(null);
  const [radius, setRadius] = useState(2000);
  const [sortBy, setSortBy] = useState("distance");
  const [availFilter, setAvailFilter] = useState("all"); // "all" | "open" | "closed"

  const search = useCallback(async (coords, serviceType, searchRadius) => {
    const r = searchRadius ?? radius;
    setLoading(true);
    setError(null);
    setActiveType(serviceType);
    setPlaces([]);

    const results = await fetchNearbyPlaces(coords, serviceType, r);
    if (results === null) { setLoading(false); return; }

    if (results.length === 0) {
      setError(`No ${serviceType}s found within ${r >= 1000 ? r/1000 + " km" : r + " m"}. Try increasing the radius.`);
    } else {
      const withDistance = results
        .map((p) => {
          const c = extractCoords(p);
          if (!c) return null;
          return { ...p, _coords: c, _distance: getDistance(coords, c) };
        })
        .filter(Boolean);
      setPlaces(withDistance);
    }
    setLoading(false);
  }, [radius]);

  const filtered = places.filter((p) => {
    if (availFilter === "all") return true;
    const status = getOpenStatus(p.tags?.opening_hours);
    if (availFilter === "open") return status === "open";
    if (availFilter === "closed") return status === "closed";
    return true;
  });

  const sortedPlaces = [...filtered].sort((a, b) => {
    if (sortBy === "distance") return a._distance - b._distance;
    if (sortBy === "name") return (a.tags?.name || "zzz").localeCompare(b.tags?.name || "zzz");
    return 0;
  });

  return { places: sortedPlaces, allPlaces: places, loading, error, activeType, radius, setRadius, sortBy, setSortBy, availFilter, setAvailFilter, search };
}
