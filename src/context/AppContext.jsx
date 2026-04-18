import { createContext, useContext, useState, useEffect, useCallback } from "react";
import {
  apiFetchFavorites,
  apiAddFavorite,
  apiRemoveFavorite,
} from "../services/backendApi";
import { placeId } from "../utils/geo";

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [theme, setTheme] = useState(
    () => localStorage.getItem("theme") || "light"
  );

  // Favorites — seeded from localStorage, then synced with backend
  const [favorites, setFavorites] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("favorites") || "[]");
    } catch {
      return [];
    }
  });

  // Apply theme
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  // Persist favorites to localStorage on every change
  useEffect(() => {
    localStorage.setItem("favorites", JSON.stringify(favorites));
  }, [favorites]);

  // On mount: try to pull favorites from backend and merge
  useEffect(() => {
    apiFetchFavorites().then((serverFavs) => {
      if (!serverFavs) return; // backend offline — keep localStorage version
      // Merge: server is source of truth, but keep any local-only entries
      setFavorites((local) => {
        const serverKeys = new Set(serverFavs.map((f) => f.placeKey));
        const localOnly = local.filter(
          (f) => !serverKeys.has(placeId(f))
        );
        return [...serverFavs, ...localOnly];
      });
    });
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((t) => (t === "light" ? "dark" : "light"));
  }, []);

  const addFavorite = useCallback((place) => {
    const pid = placeId(place);
    setFavorites((prev) => {
      if (prev.find((f) => placeId(f) === pid)) return prev;
      return [{ ...place, savedAt: Date.now() }, ...prev];
    });
    // Fire-and-forget backend sync
    apiAddFavorite(place, place._serviceType || "");
  }, []);

  const removeFavorite = useCallback((pid) => {
    setFavorites((prev) => prev.filter((f) => placeId(f) !== pid));
    apiRemoveFavorite(pid);
  }, []);

  const isFavorite = useCallback(
    (place) => {
      const pid = placeId(place);
      return favorites.some((f) => placeId(f) === pid);
    },
    [favorites]
  );

  return (
    <AppContext.Provider
      value={{
        theme,
        toggleTheme,
        favorites,
        addFavorite,
        removeFavorite,
        isFavorite,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);
