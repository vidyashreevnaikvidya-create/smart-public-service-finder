import { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useGeolocation } from "../hooks/useGeolocation";
import { useNearbyPlaces } from "../hooks/useNearbyPlaces";
import { geocodeSearch, reverseGeocode } from "../services/api";
import { useApp } from "../context/AppContext";
import { placeId } from "../utils/geo";
import MapView from "../components/MapView";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import styles from "./HomePage.module.css";

export default function HomePage() {
  const { position, setPosition, address, setAddress, geoError } = useGeolocation();
  const {
    places,
    loading,
    error,
    activeType,
    radius,
    setRadius,
    sortBy,
    setSortBy,
    availFilter,
    setAvailFilter,
    search,
  } = useNearbyPlaces();

  const { favorites } = useApp();
  const navigate = useNavigate();
  const [searchMarker, setSearchMarker] = useState(null);
  const [selectedPlace, setSelectedPlace] = useState(null);

  const handleSearch = useCallback(
    (serviceType, overrideRadius) => {
      search(position, serviceType, overrideRadius);
      setSelectedPlace(null);
    },
    [position, search]
  );

  const handleLocationSearch = useCallback(
    async (query) => {
      const results = await geocodeSearch(query);
      if (results.length === 0) return;
      const { lat, lon } = results[0];
      const newPos = [lat, lon];
      setPosition(newPos);
      setSearchMarker(newPos);
      const addr = await reverseGeocode(lat, lon);
      setAddress(addr);
      if (activeType) search(newPos, activeType);
    },
    [activeType, search, setPosition, setAddress]
  );

  const handleSelectPlace = useCallback(
    (place) => {
      setSelectedPlace(place);
      // Navigate to detail page on card click
      navigate(`/place/${encodeURIComponent(placeId(place))}`, {
        state: { place },
      });
    },
    [navigate]
  );

  return (
    <div className={styles.layout}>
      <div className={styles.sidebarWrap}>
        <Sidebar
          position={position}
          address={address}
          places={places}
          loading={loading}
          error={error || geoError}
          activeType={activeType}
          radius={radius}
          setRadius={setRadius}
          sortBy={sortBy}
          setSortBy={setSortBy}
          availFilter={availFilter}
          setAvailFilter={setAvailFilter}
          onSearch={handleSearch}
          onLocationSearch={handleLocationSearch}
          selectedPlace={selectedPlace}
          onSelectPlace={handleSelectPlace}
          favorites={favorites}
        />
      </div>
      <div className={styles.mapWrap}>
        <Topbar resultsCount={places.length} activeType={activeType} />
        <div className={styles.mapContainer}>
          <MapView
            center={position}
            places={places}
            activeType={activeType}
            searchMarker={searchMarker}
            onSelectPlace={handleSelectPlace}
          />
        </div>
      </div>
    </div>
  );
}
