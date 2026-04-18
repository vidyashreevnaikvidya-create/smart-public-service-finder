import L from "leaflet";

const makeIcon = (color, size = 30) => {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 36" width="${size}" height="${size * 1.2}">
      <path d="M12 0C5.4 0 0 5.4 0 12c0 9 12 24 12 24s12-15 12-24c0-6.6-5.4-12-12-12z"
        fill="${color}" stroke="white" stroke-width="1.5"/>
      <circle cx="12" cy="12" r="5" fill="white" opacity="0.9"/>
    </svg>
  `.trim();

  return new L.DivIcon({
    html: svg,
    className: "",
    iconSize: [size, size * 1.2],
    iconAnchor: [size / 2, size * 1.2],
    popupAnchor: [0, -(size * 1.2)],
  });
};

export const ICONS = {
  user: makeIcon("#e85d26", 34),
  hospital: makeIcon("#dc2626", 28),
  restaurant: makeIcon("#d97706", 28),
  atm: makeIcon("#2563eb", 28),
  police: makeIcon("#1d4ed8", 28),
  favorite: makeIcon("#9333ea", 28),
  default: makeIcon("#6b7280", 28),
  search: makeIcon("#16a34a", 32),
};

export const SERVICE_CONFIG = {
  hospital: {
    icon: ICONS.hospital,
    label: "Hospital",
    emoji: "🏥",
    color: "#dc2626",
    bg: "#fef2f2",
    darkBg: "#2a1010",
  },
  restaurant: {
    icon: ICONS.restaurant,
    label: "Restaurant",
    emoji: "🍽️",
    color: "#d97706",
    bg: "#fffbeb",
    darkBg: "#2a2008",
  },
  atm: {
    icon: ICONS.atm,
    label: "ATM / Bank",
    emoji: "🏧",
    color: "#2563eb",
    bg: "#eff6ff",
    darkBg: "#0f1e35",
  },
  police: {
    icon: ICONS.police,
    label: "Police",
    emoji: "👮",
    color: "#1d4ed8",
    bg: "#eff6ff",
    darkBg: "#0f1e35",
  },
};
