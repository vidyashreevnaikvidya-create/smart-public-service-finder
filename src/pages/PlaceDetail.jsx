import { useParams, useNavigate, Link, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import { useApp } from "../context/AppContext";
import { getMockRating, getOpenStatus } from "../utils/placeUtils";
import { formatDistance, placeId } from "../utils/geo";
import { SERVICE_CONFIG } from "../utils/icons";
import { apiFetchReviews, apiAddReview, apiDeleteReview, userId } from "../services/backendApi";
import StarRating from "../components/StarRating";
import OpenBadge from "../components/OpenBadge";
import styles from "./PlaceDetail.module.css";

// ── Review Section ────────────────────────────────────────────────────────────
function ReviewSection({ pid }) {
  const [reviews, setReviews] = useState([]);
  const [avgRating, setAvgRating] = useState(null);
  const [backendAvail, setBackendAvail] = useState(false);
  const [loading, setLoading] = useState(true);
  // Form state
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [userName, setUserName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitMsg, setSubmitMsg] = useState("");

  useEffect(() => {
    if (!pid) return;
    apiFetchReviews(pid).then((data) => {
      if (data) {
        setReviews(data.reviews || []);
        setAvgRating(data.averageRating);
        setBackendAvail(true);
      }
      setLoading(false);
    });
  }, [pid]);

  const handleSubmit = async () => {
    if (!backendAvail) return;
    setSubmitting(true);
    setSubmitMsg("");
    const result = await apiAddReview({ placeKey: pid, rating, comment, userName });
    if (result?.review) {
      setReviews((prev) => [result.review, ...prev.filter((r) => r.userId !== userId)]);
      setComment("");
      setSubmitMsg("✓ Review submitted!");
      // Recalculate avg
      const all = [result.review, ...reviews.filter((r) => r.userId !== userId)];
      setAvgRating(parseFloat((all.reduce((s, r) => s + r.rating, 0) / all.length).toFixed(1)));
    } else {
      setSubmitMsg("Could not submit — backend may be offline.");
    }
    setSubmitting(false);
  };

  const handleDelete = async (reviewId) => {
    const ok = await apiDeleteReview(reviewId);
    if (ok) setReviews((prev) => prev.filter((r) => r._id !== reviewId));
  };

  if (loading) {
    return <div className={styles.reviewLoading}>Loading reviews…</div>;
  }

  return (
    <div className={styles.section}>
      <h3 className={styles.sectionTitle}>
        Reviews
        {avgRating && (
          <span className={styles.avgRating}>
            <StarRating rating={avgRating} size="sm" showValue /> ({reviews.length})
          </span>
        )}
      </h3>

      {/* Submit form */}
      {backendAvail ? (
        <div className={styles.reviewForm}>
          <div className={styles.formRow}>
            <input
              className={styles.formInput}
              placeholder="Your name (optional)"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              maxLength={40}
            />
            <div className={styles.starPicker}>
              {[1,2,3,4,5].map((n) => (
                <button
                  key={n}
                  className={`${styles.starPickerBtn} ${n <= rating ? styles.starPickerActive : ""}`}
                  onClick={() => setRating(n)}
                >★</button>
              ))}
            </div>
          </div>
          <textarea
            className={styles.formTextarea}
            placeholder="Write your review…"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            maxLength={500}
            rows={3}
          />
          <div className={styles.formFooter}>
            {submitMsg && <span className={styles.submitMsg}>{submitMsg}</span>}
            <button
              className={styles.submitBtn}
              onClick={handleSubmit}
              disabled={submitting}
            >
              {submitting ? "Submitting…" : "Submit Review"}
            </button>
          </div>
        </div>
      ) : (
        <div className={styles.backendOffline}>
          ℹ️ Reviews require the backend server. Start it with <code>cd backend && npm run dev</code>.
          <br/>Showing sample reviews below.
        </div>
      )}

      {/* Review list */}
      <div className={styles.reviews}>
        {(backendAvail ? reviews : getMockReviews(pid)).map((r, i) => (
          <div key={r._id || i} className={styles.review}>
            <div className={styles.reviewHeader}>
              <span className={styles.reviewAvatar}>
                {(r.userName || r.name || "?")[0].toUpperCase()}
              </span>
              <div>
                <div className={styles.reviewName}>{r.userName || r.name || "Anonymous"}</div>
                <StarRating rating={r.rating} size="sm" showValue={false} />
              </div>
              <span className={styles.reviewDate}>
                {r.createdAt
                  ? new Date(r.createdAt).toLocaleDateString("en-IN", { day:"numeric", month:"short", year:"numeric" })
                  : r.date}
              </span>
              {r.userId === userId && (
                <button className={styles.deleteBtn} onClick={() => handleDelete(r._id)} title="Delete">✕</button>
              )}
            </div>
            {(r.comment || r.text) && (
              <p className={styles.reviewText}>{r.comment || r.text}</p>
            )}
          </div>
        ))}
        {backendAvail && reviews.length === 0 && (
          <p className={styles.noReviews}>No reviews yet — be the first!</p>
        )}
      </div>

      {!backendAvail && (
        <p className={styles.reviewDisclaimer}>
          * Sample reviews shown. Connect the backend for real user reviews.
        </p>
      )}
    </div>
  );
}

// ── Detail Row ────────────────────────────────────────────────────────────────
function DetailRow({ icon, label, children }) {
  return (
    <div className={styles.detailRow}>
      <span className={styles.detailIcon}>{icon}</span>
      <div className={styles.detailContent}>
        <span className={styles.detailLabel}>{label}</span>
        <span className={styles.detailValue}>{children}</span>
      </div>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function PlaceDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { favorites, addFavorite, removeFavorite, isFavorite } = useApp();

  const statePlace = location.state?.place ?? null;
  const favPlace = favorites.find((f) => placeId(f) === decodeURIComponent(id));
  const place = statePlace || favPlace;

  if (!place) {
    return (
      <div className={styles.notFound}>
        <div className={styles.notFoundIcon}>🔍</div>
        <h2>Place not found</h2>
        <p>This place may no longer be available or the link has expired.</p>
        <Link to="/" className={styles.backBtn}>← Back to map</Link>
      </div>
    );
  }

  const tags = place.tags || {};
  const cfg = SERVICE_CONFIG[place._serviceType] || {};
  const rating = getMockRating(place);
  const isFav = isFavorite(place);
  const pid = placeId(place);

  const name       = tags.name || "Unnamed Place";
  const amenity    = tags.amenity || place._serviceType || "";
  const street     = tags["addr:street"] || "";
  const city       = tags["addr:city"] || tags["addr:suburb"] || "";
  const postcode   = tags["addr:postcode"] || "";
  const phone      = tags.phone || tags["contact:phone"] || "";
  const website    = tags.website || tags["contact:website"] || "";
  const email      = tags.email || tags["contact:email"] || "";
  const openHours  = tags.opening_hours || "";
  const wheelchair = tags.wheelchair || "";
  const cuisine    = tags.cuisine || "";
  const operator   = tags.operator || "";
  const network    = tags.network || "";
  const fee        = tags.fee || "";

  return (
    <div className={styles.page}>
      {/* Nav */}
      <div className={styles.nav}>
        <button className={styles.backBtn} onClick={() => navigate(-1)}>← Back</button>
        <Link to="/favorites" className={styles.navLink}>★ Saved places</Link>
      </div>

      <div className={styles.container}>
        {/* Hero */}
        <div className={styles.hero} style={{ borderLeftColor: cfg.color || "var(--accent)" }}>
          <div className={styles.heroLeft}>
            <div className={styles.heroEmoji} style={{ background: cfg.bg || "var(--bg2)" }}>
              {cfg.emoji || "📍"}
            </div>
            <div>
              <h1 className={styles.name}>{name}</h1>
              <div className={styles.heroMeta}>
                {amenity && (
                  <span className={styles.typeTag} style={{ background: cfg.bg, color: cfg.color }}>
                    {amenity.replace(/_/g, " ")}
                  </span>
                )}
                <OpenBadge openingHours={openHours} />
                {place._distance !== undefined && (
                  <span className={styles.distTag}>📏 {formatDistance(place._distance)}</span>
                )}
              </div>
            </div>
          </div>
          <button
            className={`${styles.favBtn} ${isFav ? styles.favBtnActive : ""}`}
            onClick={() => isFav ? removeFavorite(pid) : addFavorite({ ...place })}
          >
            {isFav ? "★ Saved" : "☆ Save"}
          </button>
        </div>

        {/* Mock rating (clearly labeled) */}
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>Overall Rating</h3>
          <div className={styles.ratingRow}>
            <StarRating rating={rating} size="lg" showValue mock />
            <span className={styles.ratingNote}>
              * Estimated — OSM does not provide verified ratings
            </span>
          </div>
        </div>

        {/* Details */}
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>Details</h3>
          <div className={styles.detailGrid}>
            {(street || city || postcode) && (
              <DetailRow icon="📍" label="Address">
                {[street, city, postcode].filter(Boolean).join(", ")}
              </DetailRow>
            )}
            {phone && (
              <DetailRow icon="📞" label="Phone">
                <a href={`tel:${phone}`} className={styles.link}>{phone}</a>
              </DetailRow>
            )}
            {email && (
              <DetailRow icon="✉️" label="Email">
                <a href={`mailto:${email}`} className={styles.link}>{email}</a>
              </DetailRow>
            )}
            {website && (
              <DetailRow icon="🔗" label="Website">
                <a href={website} target="_blank" rel="noreferrer" className={styles.link}>
                  {website.replace(/^https?:\/\//, "").replace(/\/$/, "")}
                </a>
              </DetailRow>
            )}
            {openHours && (
              <DetailRow icon="🕐" label="Hours">{openHours}</DetailRow>
            )}
            {cuisine && (
              <DetailRow icon="🍴" label="Cuisine">{cuisine.replace(/;/g, ", ")}</DetailRow>
            )}
            {operator && <DetailRow icon="🏢" label="Operator">{operator}</DetailRow>}
            {network  && <DetailRow icon="🌐" label="Network">{network}</DetailRow>}
            {fee      && <DetailRow icon="💰" label="Fee">{fee}</DetailRow>}
            {wheelchair && (
              <DetailRow icon="♿" label="Accessibility">
                {wheelchair === "yes" ? "Wheelchair accessible" :
                 wheelchair === "no" ? "Not accessible" :
                 wheelchair === "limited" ? "Limited access" : wheelchair}
              </DetailRow>
            )}
            {place.type && (
              <DetailRow icon="🗂️" label="OSM ID">{place.type} #{place.id}</DetailRow>
            )}
          </div>
        </div>

        {/* Map links */}
        {place._coords && (
          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>Location</h3>
            <div className={styles.coordBox}>
              <span className={styles.coordText}>
                {place._coords[0].toFixed(6)}, {place._coords[1].toFixed(6)}
              </span>
              <div className={styles.mapLinks}>
                <a
                  href={`https://www.openstreetmap.org/?mlat=${place._coords[0]}&mlon=${place._coords[1]}&zoom=17`}
                  target="_blank" rel="noreferrer" className={styles.mapLinkBtn}
                >
                  🗺 OpenStreetMap ↗
                </a>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${place._coords[0]},${place._coords[1]}`}
                  target="_blank" rel="noreferrer" className={styles.mapLinkBtn}
                >
                  📍 Google Maps ↗
                </a>
              </div>
            </div>
          </div>
        )}

        {/* Reviews (real via backend, mock fallback) */}
        <ReviewSection pid={pid} />
      </div>
    </div>
  );
}

// ── Mock reviews fallback ─────────────────────────────────────────────────────
function getMockReviews(pid) {
  const seed = String(pid).split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  const pool = [
    { name: "Priya S.", texts: ["Very helpful staff, clean and well-maintained.", "Quick service, didn't have to wait long."], ratings: [4.5, 5.0] },
    { name: "Rahul M.", texts: ["Decent place. Parking can be tricky.", "Staff was courteous and professional."], ratings: [3.5, 4.5] },
    { name: "Ananya K.", texts: ["Excellent! Found everything I needed.", "One of the better ones in this area."], ratings: [5.0, 4.5] },
  ];
  const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  return pool.map((r, i) => ({
    name: r.name,
    text: r.texts[(seed + i * 3) % r.texts.length],
    rating: r.ratings[(seed + i) % r.ratings.length],
    date: `${((seed + i * 13) % 28) + 1} ${months[(seed + i * 7) % 12]} 2025`,
  }));
}
