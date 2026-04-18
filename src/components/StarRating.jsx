import styles from "./StarRating.module.css";

export default function StarRating({ rating, size = "sm", showValue = true, mock = false }) {
  const full = Math.floor(rating);
  const hasHalf = rating - full >= 0.5;
  const empty = 5 - full - (hasHalf ? 1 : 0);

  return (
    <span className={`${styles.wrap} ${styles[size]}`} title={mock ? "Estimated rating" : `${rating} / 5`}>
      {"★".repeat(full)}
      {hasHalf && <span className={styles.half}>★</span>}
      {"☆".repeat(empty)}
      {showValue && (
        <span className={styles.value}>
          {rating.toFixed(1)}
          {mock && <span className={styles.mock}>*</span>}
        </span>
      )}
    </span>
  );
}
