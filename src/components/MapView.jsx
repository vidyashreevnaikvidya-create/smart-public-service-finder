import { useEffect, useRef } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { ICONS, SERVICE_CONFIG } from "../utils/icons";
import { formatDistance, placeId } from "../utils/geo";
import { useApp } from "../context/AppContext";
import styles from "./MapView.module.css";

// Stable view updater — only pans if center actually changes
function MapController({ center }) {
  const map = useMap();
  const prevCenter = useRef(null);

  useEffect(() => {
    if (
      !prevCenter.current ||
      prevCenter.current[0] !== center[0] ||
      prevCenter.current[1] !== center[1]
    ) {
      map.setView(center, map.getZoom() < 13 ? 14 : map.getZoom(), {
        animate: true,
        duration: 0.8,
      });
      prevCenter.current = center;
    }
  }, [center, map]);

  return null;
}

function PlacePopup({ place, activeType, onFavorite, isFav }) {
  const cfg = SERVICE_CONFIG[activeType] || {};
  const name = place.tags?.name || "Unnamed Place";
  const amenity = place.tags?.amenity || activeType || "";
  const phone = place.tags?.phone || place.tags?.["contact:phone"] || "";
  const website = place.tags?.website || place.tags?.["contact:website"] || "";
  const street = place.tags?.["addr:street"] || "";
  const city = place.tags?.["addr:city"] || "";
  const openingHours = place.tags?.opening_hours || "";

  return (
    <div className={styles.popup}>
      <div className={styles.popupHeader} style={{ background: cfg.bg || "#f5f3ee" }}>
        <span className={styles.popupEmoji}>{cfg.emoji || "📍"}</span>
        <div>
          <div className={styles.popupName}>{name}</div>
          <div className={styles.popupType}>{amenity.replace(/_/g, " ")}</div>
        </div>
      </div>
      <div className={styles.popupBody}>
        {(street || city) && (
          <div className={styles.popupRow}>
            <span>📍</span>
            <span>{[street, city].filter(Boolean).join(", ")}</span>
          </div>
        )}
        {place._distance !== undefined && (
          <div className={styles.popupRow}>
            <span>📏</span>
            <span>{formatDistance(place._distance)} away</span>
          </div>
        )}
        {phone && (
          <div className={styles.popupRow}>
            <span>📞</span>
            <a href={`tel:${phone}`} style={{ color: "var(--accent)" }}>{phone}</a>
          </div>
        )}
        {openingHours && (
          <div className={styles.popupRow}>
            <span>🕐</span>
            <span>{openingHours}</span>
          </div>
        )}
        {website && (
          <div className={styles.popupRow}>
            <span>🔗</span>
            <a href={website} target="_blank" rel="noreferrer" style={{ color: "var(--accent)" }}>
              Website
            </a>
          </div>
        )}
        <button
          className={`${styles.favBtn} ${isFav ? styles.favActive : ""}`}
          onClick={() => onFavorite(place)}
        >
          {isFav ? "★ Saved" : "☆ Save"}
        </button>
      </div>
    </div>
  );
}

export default function MapView({
  center,
  places,
  activeType,
  searchMarker,
  onSelectPlace,
}) {
  const { addFavorite, removeFavorite, isFavorite } = useApp();
  const cfg = SERVICE_CONFIG[activeType] || {};

  const handleFavorite = (place) => {
    if (isFavorite(place)) removeFavorite(placeId(place));
    else addFavorite({ ...place, _serviceType: activeType });
  };

  return (
    <MapContainer
      center={center}
      zoom={14}
      style={{ height: "100%", width: "100%" }}
      zoomControl={false}
    >
      <MapController center={center} />

      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://openstreetmap.org">OpenStreetMap</a>'
        maxZoom={19}
      />

      {/* User marker */}
      <Marker position={center} icon={ICONS.user} zIndexOffset={1000}>
        <Popup>
          <div style={{ padding: "8px 12px", fontWeight: 600, color: "var(--accent)" }}>
            📍 You are here
          </div>
        </Popup>
      </Marker>

      {/* Manual search marker */}
      {searchMarker && (
        <Marker position={searchMarker} icon={ICONS.search}>
          <Popup>
            <div style={{ padding: "8px 12px" }}>🔍 Searched location</div>
          </Popup>
        </Marker>
      )}

      {/* Place markers */}
      {places.map((place) => {
        const coords = place._coords;
        if (!coords) return null;

        const icon = cfg.icon || ICONS.default;
        const isFav = isFavorite(place);

        return (
          <Marker
            key={placeId(place)}
            position={coords}
            icon={isFav ? ICONS.favorite : icon}
            eventHandlers={{
              click: () => onSelectPlace && onSelectPlace(place),
            }}
          >
            <Popup minWidth={220}>
              <PlacePopup
                place={place}
                activeType={activeType}
                onFavorite={handleFavorite}
                isFav={isFav}
              />
            </Popup>
          </Marker>
        );
      })}
    </MapContainer>
  );
}
