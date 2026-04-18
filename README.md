# Smart Public Service Finder 🗺️

A full-stack React + Node.js web app for finding nearby public services — hospitals, restaurants, ATMs, and police stations — with routing, reviews, ratings, favorites, and dark mode.

---

## Features

| Feature | Details |
|---|---|
| 📍 Auto-location | Detects user location via Geolocation API |
| 🔍 Location search | Forward geocoding with Nominatim |
| 🏥🍽️🏧👮 4 service types | Hospital, Restaurant, ATM, Police |
| 📏 Radius filter | 500m / 1km / 2km / 5km |
| 🕐 Open/Closed filter | Parse opening_hours from OSM data |
| 🔤 Sort | By distance or name |
| ★ Ratings | Mock ratings (OSM has no ratings) — clearly labeled |
| ★ Favorites | Saved to localStorage + synced to MongoDB backend |
| 🗺 Map | Interactive Leaflet map with custom SVG markers |
| 📄 Details page | Full place detail with reviews — `/place/:id` |
| 💬 Real reviews | Submit, view, delete via Express/MongoDB backend |
| 🌙 Dark mode | Full CSS variable system |
| 🚨 Emergency | Quick-dial buttons: 100, 108, 101, 1091 |
| 📱 Responsive | Works on mobile and desktop |

---

## Routes

| Path | Component | Description |
|---|---|---|
| `/` | `HomePage` | Map + sidebar search |
| `/place/:id` | `PlaceDetail` | Full place details + reviews |
| `/favorites` | `Favorites` | All saved places |

---

## Tech Stack

**Frontend**
- React 18, React Router v6
- react-leaflet + Leaflet.js
- CSS Modules
- `useState`, `useContext`, custom hooks

**Backend (optional but recommended)**
- Node.js + Express
- MongoDB + Mongoose
- REST API: `/api/favorites`, `/api/reviews`

**APIs**
- [Overpass API](https://overpass-api.de) — OSM amenity search
- [Nominatim](https://nominatim.openstreetmap.org) — geocoding + fallback
- Browser Geolocation API

---

## Project Structure

```
smart-finder/
├── frontend (src/)
│   ├── components/
│   │   ├── MapView.jsx          # Map + markers + popups
│   │   ├── Sidebar.jsx          # Search, filters, results list
│   │   ├── Topbar.jsx           # Emergency buttons + theme
│   │   ├── StarRating.jsx       # Reusable star component
│   │   └── OpenBadge.jsx        # Open/Closed/Unknown badge
│   ├── context/
│   │   └── AppContext.jsx       # Theme + favorites (localStorage + backend sync)
│   ├── hooks/
│   │   ├── useGeolocation.js    # Browser GPS detection
│   │   └── useNearbyPlaces.js   # Fetch + sort + availability filter
│   ├── pages/
│   │   ├── HomePage.jsx         # / route
│   │   ├── PlaceDetail.jsx      # /place/:id route
│   │   └── Favorites.jsx        # /favorites route
│   ├── services/
│   │   ├── api.js               # Overpass + Nominatim calls
│   │   └── backendApi.js        # Express backend calls
│   └── utils/
│       ├── geo.js               # extractCoords, getDistance
│       ├── icons.js             # Custom Leaflet SVG icons
│       └── placeUtils.js        # getMockRating, getOpenStatus
│
└── backend/
    ├── models/
    │   ├── Favorite.js          # Mongoose favorites schema
    │   └── Review.js            # Mongoose reviews schema
    ├── controllers/
    │   ├── favoritesController.js
    │   └── reviewsController.js
    ├── routes/
    │   ├── favorites.js         # GET/POST/DELETE /api/favorites
    │   └── reviews.js           # GET/POST/DELETE /api/reviews
    ├── server.js                # Express entry point
    └── .env.example             # Environment variable template
```

---

## Setup — Frontend Only (No Backend Required)

```bash
# In the project root
npm install
npm run dev
# Open http://localhost:5173
```

The app works fully without the backend.  
Favorites are stored in localStorage. Reviews show sample data.

---

## Setup — With Backend (MongoDB + Reviews)

### 1. Get a free MongoDB Atlas cluster
- Go to https://www.mongodb.com/atlas
- Create a free cluster
- Click **Connect → Drivers** → copy the connection string

### 2. Configure backend
```bash
cd backend
cp .env.example .env
# Edit .env and paste your MONGO_URI
npm install
npm run dev   # Starts on http://localhost:5000
```

### 3. Start frontend (separate terminal)
```bash
# In project root
npm run dev
```

Vite automatically proxies `/api/*` to `localhost:5000` — no CORS issues.

### API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Server + DB status |
| `GET` | `/api/favorites?userId=xxx` | Get user's favorites |
| `POST` | `/api/favorites` | Save a favorite |
| `DELETE` | `/api/favorites/:placeKey?userId=xxx` | Remove favorite |
| `GET` | `/api/reviews/:placeKey` | Get reviews for a place |
| `POST` | `/api/reviews` | Submit a review |
| `DELETE` | `/api/reviews/:id?userId=xxx` | Delete your review |

---

## Build for Production

```bash
npm run build    # Outputs to dist/
npm run preview  # Preview the production build
```
