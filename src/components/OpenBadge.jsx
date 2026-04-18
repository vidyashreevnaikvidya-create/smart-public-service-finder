import { getOpenStatus } from "../utils/placeUtils";
import styles from "./OpenBadge.module.css";

export default function OpenBadge({ openingHours }) {
  const status = getOpenStatus(openingHours);

  if (status === "unknown" && !openingHours) return null;

  const label =
    status === "open" ? "Open now" :
    status === "closed" ? "Closed" :
    "Hours vary";

  return (
    <span className={`${styles.badge} ${styles[status]}`}>
      <span className={styles.dot} />
      {label}
    </span>
  );
}
