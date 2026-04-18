import { Link, useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { SERVICE_CONFIG } from "../utils/icons";
import { getMockRating, getOpenStatus } from "../utils/placeUtils";
import { formatDistance, placeId } from "../utils/geo";
import StarRating from "../components/StarRating";
import OpenBadge from "../components/OpenBadge";
import styles from "./Favorites.module.css";

export default function Favorites() {
  const { favorites, removeFavorite } = useApp();
  const navigate = useNavigate();

  const goToPlace = (place) => {
    navigate(`/place/${encodeURIComponent(placeId(place))}`, {
      state: { place },
    });
  };

  return (
    <div className={styles.page}>
      <div className={styles.nav}>
        <Link to="/" className={styles.backBtn}>← Back to map</Link>
        <h1 className={styles.title}>★ Saved Places</h1>
        <span className={styles.count}>{favorites.length} saved</span>
      </div>

      <div className={styles.container}>
        {favorites.length === 0 ? (
          <div className={styles.empty}>
            <span className={styles.emptyIcon}>☆</span>
            <p>No saved places yet.</p>
            <p className={styles.emptyHint}>Click the ☆ icon on any place to save it.</p>
            <Link to="/" className={styles.exploreBtn}>Explore nearby places →</Link>
          </div>
        ) : (
          <div className={styles.grid}>
            {favorites.map((place) => {
              const cfg = SERVICE_CONFIG[place._serviceType] || {};
              const name = place.tags?.name || "Unnamed Place";
              const street = place.tags?.["addr:street"] || "";
              const rating = getMockRating(place);
              const openStatus = getOpenStatus(place.tags?.opening_hours);
              const pid = placeId(place);

              return (
                <div
                  key={pid}
                  className={styles.card}
                  onClick={() => goToPlace(place)}
                >
                  <div
                    className={styles.cardTop}
                    style={{ background: cfg.bg || "var(--bg2)" }}
                  >
                    <span className={styles.cardEmoji}>{cfg.emoji || "📍"}</span>
                    <button
                      className={styles.removeBtn}
                      onClick={(e) => {
                        e.stopPropagation();
                        removeFavorite(pid);
                      }}
                      title="Remove from saved"
                    >
                      ✕
                    </button>
                  </div>

                  <div className={styles.cardBody}>
                    <div className={styles.cardName}>{name}</div>
                    {street && <div className={styles.cardStreet}>{street}</div>}

                    <div className={styles.cardMeta}>
                      <StarRating rating={rating} size="sm" mock />
                    </div>

                    <div className={styles.cardFooter}>
                      <OpenBadge openingHours={place.tags?.opening_hours} />
                      {place._distance !== undefined && (
                        <span className={styles.dist}>
                          {formatDistance(place._distance)}
                        </span>
                      )}
                    </div>

                    {place._serviceType && (
                      <span
                        className={styles.typeTag}
                        style={{ background: cfg.bg, color: cfg.color }}
                      >
                        {cfg.label || place._serviceType}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
