import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { SERVICE_CONFIG } from "../utils/icons";
import { RADIUS_OPTIONS } from "../services/api";
import { formatDistance, placeId } from "../utils/geo";
import { getMockRating, getOpenStatus } from "../utils/placeUtils";
import { useApp } from "../context/AppContext";
import StarRating from "./StarRating";
import OpenBadge from "./OpenBadge";
import styles from "./Sidebar.module.css";

function PlaceCard({ place, activeType, isSelected, onViewDetail }) {
  const { addFavorite, removeFavorite, isFavorite } = useApp();
  const cfg = SERVICE_CONFIG[activeType] || {};
  const isFav = isFavorite(place);
  const name = place.tags?.name || "Unnamed Place";
  const street = place.tags?.["addr:street"] || "";
  const rating = getMockRating(place);

  const handleFav = (e) => {
    e.stopPropagation();
    if (isFav) removeFavorite(placeId(place));
    else addFavorite({ ...place, _serviceType: activeType });
  };

  return (
    <div
      className={`${styles.card} ${isSelected ? styles.cardSelected : ""}`}
      onClick={onViewDetail}
    >
      <div className={styles.cardLeft} style={{ background: cfg.bg || "var(--bg2)" }}>
        <span style={{ fontSize: 20 }}>{cfg.emoji || "📍"}</span>
      </div>
      <div className={styles.cardContent}>
        <div className={styles.cardName}>{name}</div>
        {street && <div className={styles.cardSub}>{street}</div>}
        <div className={styles.cardMetaRow}>
          <StarRating rating={rating} size="sm" showValue mock />
          <OpenBadge openingHours={place.tags?.opening_hours} />
        </div>
        {place._distance !== undefined && (
          <div className={styles.cardDist}>{formatDistance(place._distance)}</div>
        )}
      </div>
      <button
        className={`${styles.favIcon} ${isFav ? styles.favIconActive : ""}`}
        onClick={handleFav}
        title={isFav ? "Remove from favorites" : "Add to favorites"}
      >
        {isFav ? "★" : "☆"}
      </button>
    </div>
  );
}

export default function Sidebar({
  address, places, loading, error, activeType,
  radius, setRadius, sortBy, setSortBy, availFilter, setAvailFilter,
  onSearch, onLocationSearch, selectedPlace, onSelectPlace, favorites,
}) {
  const [searchText, setSearchText] = useState("");
  const [activeTab, setActiveTab] = useState("results");
  const inputRef = useRef(null);
  const navigate = useNavigate();

  const handleKeyDown = (e) => { if (e.key === "Enter") handleGo(); };
  const handleGo = () => { if (searchText.trim()) onLocationSearch(searchText.trim()); };

  const displayPlaces = activeTab === "favorites" ? favorites : places;

  const handleViewDetail = (place) => {
    onSelectPlace(place);
  };

  return (
    <div className={styles.sidebar}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.logo}>
          <span className={styles.logoIcon}>◈</span>
          <span className={styles.logoText}>ServiceFinder</span>
        </div>
        {address.road && (
          <div className={styles.address}>
            <span className={styles.addressDot} />
            <span>{address.road}{address.area ? `, ${address.area}` : ""}</span>
          </div>
        )}
        <div className={styles.searchBox}>
          <span className={styles.searchIcon}>⌕</span>
          <input ref={inputRef} className={styles.searchInput} value={searchText}
            onChange={(e) => setSearchText(e.target.value)} onKeyDown={handleKeyDown}
            placeholder="Search a location..." />
          {searchText && <button className={styles.clearBtn} onClick={() => setSearchText("")}>×</button>}
          <button className={styles.goBtn} onClick={handleGo}>Go</button>
        </div>
      </div>

      {/* Service buttons */}
      <div className={styles.services}>
        {Object.entries(SERVICE_CONFIG).map(([key, cfg]) => (
          <button key={key}
            className={`${styles.serviceBtn} ${activeType === key ? styles.serviceBtnActive : ""}`}
            onClick={() => onSearch(key)}
            style={activeType === key ? { background: cfg.bg, borderColor: cfg.color, color: cfg.color } : {}}>
            <span>{cfg.emoji}</span>
            <span className={styles.serviceBtnLabel}>{cfg.label}</span>
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className={styles.filters}>
        <div className={styles.filterGroup}>
          <label className={styles.filterLabel}>Radius</label>
          <div className={styles.filterPills}>
            {RADIUS_OPTIONS.map((opt) => (
              <button key={opt.value}
                className={`${styles.pill} ${radius === opt.value ? styles.pillActive : ""}`}
                onClick={() => { setRadius(opt.value); if (activeType) onSearch(activeType, opt.value); }}>
                {opt.label}
              </button>
            ))}
          </div>
        </div>
        <div className={styles.filterGroup}>
          <label className={styles.filterLabel}>Status</label>
          <div className={styles.filterPills}>
            {[["all","All"],["open","Open now"],["closed","Closed"]].map(([val, label]) => (
              <button key={val}
                className={`${styles.pill} ${availFilter === val ? styles.pillActive : ""}`}
                onClick={() => setAvailFilter(val)}>
                {label}
              </button>
            ))}
          </div>
        </div>
        <div className={styles.filterGroup}>
          <label className={styles.filterLabel}>Sort</label>
          <div className={styles.filterPills}>
            {[["distance","📏 Distance"],["name","🔤 Name"]].map(([val, label]) => (
              <button key={val}
                className={`${styles.pill} ${sortBy === val ? styles.pillActive : ""}`}
                onClick={() => setSortBy(val)}>
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className={styles.tabs}>
        <button className={`${styles.tab} ${activeTab === "results" ? styles.tabActive : ""}`}
          onClick={() => setActiveTab("results")}>
          Results {places.length > 0 && <span className={styles.badge}>{places.length}</span>}
        </button>
        <button className={`${styles.tab} ${activeTab === "favorites" ? styles.tabActive : ""}`}
          onClick={() => { setActiveTab("favorites"); navigate("/favorites"); }}>
          Saved ★ {favorites.length > 0 && <span className={styles.badge}>{favorites.length}</span>}
        </button>
      </div>

      {/* Results */}
      <div className={styles.results}>
        {loading && (
          <div className={styles.loading}>
            <div className={styles.spinner} />
            <span>Finding {activeType}s nearby…</span>
          </div>
        )}
        {!loading && error && (
          <div className={styles.errorMsg}><span>⚠️</span><span>{error}</span></div>
        )}
        {!loading && !error && activeTab === "results" && places.length === 0 && activeType && (
          <div className={styles.emptyMsg}>
            <span style={{ fontSize: 32 }}>{SERVICE_CONFIG[activeType]?.emoji}</span>
            <span>No {activeType}s found{availFilter !== "all" ? ` (${availFilter})` : ""}</span>
            <span style={{ fontSize: 12, color: "var(--text3)" }}>
              {availFilter !== "all" ? "Try the 'All' filter" : "Try increasing the radius"}
            </span>
          </div>
        )}
        {!loading && displayPlaces.map((place) => (
          <PlaceCard
            key={placeId(place)}
            place={place}
            activeType={place._serviceType || activeType}
            isSelected={selectedPlace && placeId(selectedPlace) === placeId(place)}
            onViewDetail={() => handleViewDetail(place)}
          />
        ))}
      </div>
    </div>
  );
}
