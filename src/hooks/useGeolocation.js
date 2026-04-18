import { useState, useEffect } from "react";
import { reverseGeocode } from "../services/api";

export function useGeolocation() {
  const [position, setPosition] = useState([12.9716, 77.5946]); // Bengaluru default
  const [address, setAddress] = useState({});
  const [geoError, setGeoError] = useState(null);
  const [geoLoading, setGeoLoading] = useState(true);

  useEffect(() => {
    if (!navigator.geolocation) {
      setGeoError("Geolocation not supported");
      setGeoLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude: lat, longitude: lon } = pos.coords;
        setPosition([lat, lon]);
        const addr = await reverseGeocode(lat, lon);
        setAddress(addr);
        setGeoLoading(false);
      },
      (err) => {
        console.warn("Geolocation error:", err.message);
        setGeoError("Location access denied — using default location");
        reverseGeocode(12.9716, 77.5946).then(setAddress);
        setGeoLoading(false);
      },
      { timeout: 8000, maximumAge: 60000 }
    );
  }, []);

  return { position, setPosition, address, setAddress, geoError, geoLoading };
}
