import { useApp } from "../context/AppContext";
import styles from "./Topbar.module.css";

const EMERGENCY_SERVICES = [
  { name: "Police", number: "100", emoji: "👮" },
  { name: "Ambulance", number: "108", emoji: "🚑" },
  { name: "Fire", number: "101", emoji: "🚒" },
  { name: "Women Helpline", number: "1091", emoji: "🆘" },
];

export default function Topbar({ resultsCount, activeType }) {
  const { theme, toggleTheme } = useApp();

  return (
    <div className={styles.topbar}>
      {/* Results info */}
      <div className={styles.info}>
        {activeType && resultsCount > 0 && (
          <span className={styles.resultsTag}>
            {resultsCount} {activeType}s found
          </span>
        )}
      </div>

      <div className={styles.right}>
        {/* Emergency */}
        <div className={styles.emergencyGroup}>
          <span className={styles.emergencyLabel}>Emergency</span>
          {EMERGENCY_SERVICES.map((s) => (
            <a
              key={s.number}
              href={`tel:${s.number}`}
              className={styles.emergencyBtn}
              title={`${s.name}: ${s.number}`}
            >
              <span>{s.emoji}</span>
              <span className={styles.emergencyNum}>{s.number}</span>
            </a>
          ))}
        </div>

        {/* Theme toggle */}
        <button
          className={styles.themeBtn}
          onClick={toggleTheme}
          title={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
        >
          {theme === "light" ? "◑" : "◐"}
        </button>
      </div>
    </div>
  );
}
