# VAYURA AI — Breathe Better. Live Smarter.

**PromptWars Virtual — Challenge 6: Urban Air Quality Assistant**

VAYURA AI is a GenAI-powered clean-air companion that helps families and communities navigate severe winter smog and urban air pollution. Instead of stopping at raw AQI numbers, it translates real-time environmental data into personalized daily routines, indoor air quality actions, sustainable commute swaps, and deterministic environmental impact comparisons — all wrapped in an award-worthy immersive 3D experience.

## Official Problem Statement
> Create a GenAI-powered assistant that helps families and communities navigate severe winter smog and urban air pollution. The application should suggest low-emission daily routines, indoor air quality hacks, and sustainable alternatives tailored to their location and lifestyle, while clearly explaining the direct impact of their choices.

---

## Key Innovations

1. **Smart AI Day Planner**: Converts hourly AQI forecasts, commute mode, exercise preferences, and family profiles into an actionable timeline with fallback actions if air quality worsens.
2. **Deterministic What-If Impact Simulator**: Uses documented transport emission factors (`server/src/config/emissionFactors.ts`) from UK DESNZ/DEFRA and ICCT to compare baseline vs. alternative commutes (CO₂e, PM2.5, NOx, cost) while Gemini explains the results in plain language without inventing numbers.
3. **Exposure vs. Emissions Clarity**: Explicitly distinguishes personal exposure reduction (masking, timed ventilation, source control) from emissions reduction (metro, carpooling, anti-idling).
4. **Multilingual & Family-Aware**: Supports English, Hindi, and Hinglish, with optional local family profiles (children, elderly, respiratory sensitivity).
5. **Cinematic 3D Landing Page**: GSAP ScrollTrigger-driven 5-section storytelling journey through a live 3D miniature city powered by React Three Fiber.
6. **AQI-Reactive 3D City Dashboard**: 3D city scene on the Overview page that updates fog, haze, and particle density based on live US EPA AQI data.
7. **Interactive Indoor House Explorer**: Cutaway 3D house model on the Indoor Air Guide page with 5 interactive room toggles (ventilation, air purifier, plants, smoking, cooking).
8. **Before/After Impact Comparison Scene**: Animated 3D scene on the Impact Simulator page with a slider comparing pre-change vs. post-change urban environments.
9. **Reactive AI Assistant Orb**: An animated 3D orb on the AI Assistant page that reacts visually to conversation state (idle, typing, processing, done, error).
10. **3D Earth Globe**: Rotating globe on the Community Map page, with markers for selected and queried cities.
11. **Resilient Architecture**: In-memory TTL caching, stale-data indicators, deterministic fallbacks when `GEMINI_API_KEY` is absent, and an explicitly labeled **Winter Smog Demo Mode**.

---

## Technology Stack

### Frontend
- **React** + **Vite** + **TypeScript**
- **Tailwind CSS** + **shadcn/ui-compatible primitives** + **Lucide React** icons
- **Framer Motion** — micro-interactions and entrance animations
- **Recharts** — pollutant charts and AQI forecast
- **Leaflet** + **OpenStreetMap** — Community Map

### 3D & Animation
- **Three.js** — WebGL rendering
- **@react-three/fiber** — React bindings for Three.js (R3F v8)
- **@react-three/drei** — Helpers (OrbitControls, Html overlays, Environment)
- **GSAP** + **ScrollTrigger** — Cinematic scroll-driven landing page camera

### Backend
- **Node.js** + **Express.js** + **TypeScript**
- **Zod** — Runtime schema validation
- **Helmet** + **Express Rate Limit** — Security

### Artificial Intelligence
- **Google Gemini API** (`@google/genai`) — Structured JSON responses, context-aware prompts, deterministic fallbacks
- Gemini model configurable via `GEMINI_MODEL` environment variable (default: `gemini-2.5-flash`)

### Environmental Data
- **Open-Meteo Air Quality API** — US EPA AQI, PM2.5, PM10, NO₂, CO, SO₂, O₃
- **Open-Meteo Weather API** — Temperature, humidity, wind speed
- **Open-Meteo Geocoding API** — City search
- **Browser Geolocation API** — Current location detection

### Storage
- Browser **localStorage** — preferences, family profiles, activity history (no database or auth complexity for MVP)

---

## Application Pages

| Page | Description |
|---|---|
| **Landing** | Cinematic 3D scroll-driven hero with GSAP ScrollTrigger + React Three Fiber |
| **Overview** | Live AQI dashboard + AirQualityScene 3D city with pollution hotspots |
| **AI Assistant** | Context-aware chat with reactive AssistantOrb 3D visualization |
| **Smart Day Planner** | Gemini-powered hourly schedule based on AQI forecasts and lifestyle |
| **Indoor Air Guide** | AI indoor recommendations + IndoorHouseScene cutaway 3D house |
| **Eco Alternatives** | Personalized sustainable transport and lifestyle swaps |
| **Impact Simulator** | Deterministic emissions comparison + ImpactComparisonScene before/after slider |
| **Community Map** | Leaflet map + EarthGlobe 3D rotating globe with city markers |
| **My Impact** | Personal environmental progress tracker and green habit scoring |
| **Settings** | Family profile, language, AQI preferences, Low Graphics Mode toggle |

---

## Architecture

```
[React + Vite Client]  <--->  [Express + TypeScript API (/api)]
   - 3D Landing Page (R3F)       - /api/geocode      (Open-Meteo Geocoding)
   - Overview + AirQualityScene  - /api/air-quality  (Open-Meteo AQ + Weather)
   - AI Assistant + AssistantOrb - /api/forecast     (Hourly/Daily Outlook)
   - Day Planner                 - /api/ai/*         (Gemini + Zod + Fallbacks)
   - Indoor Guide + HouseScene   - /api/impact/*     (Deterministic Emissions)
   - Eco Alternatives
   - Impact Simulator + 3D Slider
   - Community Map + EarthGlobe
   - My Impact & Settings
```

---

## 3D Scenes Overview

> **Note**: All 3D visualizations are conceptual models for educational illustration. They are not geo-accurate simulations or measured atmospheric dispersion models. Scene descriptions clearly label this.

| Scene | Location | Features |
|---|---|---|
| **CityScene** | Landing Page | Miniature city with buildings, roads, trees, vehicles, lights |
| **AirQualityScene** | Overview Page | AQI-reactive fog/haze/particles + 5 clickable Pollution Source hotspots |
| **IndoorHouseScene** | Indoor Air Guide | Cutaway house with 5 interactive room toggle buttons and camera switching |
| **ImpactComparisonScene** | Impact Simulator | Before/After slider with animated vehicle count interpolation |
| **AssistantOrb** | AI Assistant | 5-state reactive orb (idle, typing, processing, done, error) |
| **EarthGlobe** | Community Map | Rotating globe with lat/lon markers for selected cities |

---

## Local Installation & Setup

1. **Install dependencies**:
   ```bash
   npm run install:all
   ```
2. **Configure environment variables**:
   Copy `.env.example` to `.env` and add your Gemini API key (optional — deterministic fallbacks work even without a key):
   ```bash
   cp .env.example .env
   ```
   Variables in `.env`:
   - `GEMINI_API_KEY=` *(server-only, never exposed to frontend)*
   - `GEMINI_MODEL=gemini-2.5-flash`
   - `PORT=5050` *(use 5050 on macOS to avoid AirPlay conflict on port 5000)*
   - `NODE_ENV=development`
   - `CLIENT_URL=http://localhost:5173`

3. **Run in development**:
   ```bash
   npm run dev
   ```
   Frontend runs on `http://localhost:5173` and proxies `/api` to `http://localhost:5050`.

---

## API Documentation

| Endpoint | Description |
|---|---|
| `GET /api/health` | Server status, Gemini config, cache stats |
| `GET /api/geocode?q=Delhi` | City search via Open-Meteo Geocoding |
| `GET /api/air-quality?lat=28.61&lon=77.21&city=New%20Delhi` | Current + hourly + 5-day US EPA AQI report |
| `GET /api/forecast?lat=28.61&lon=77.21` | Hourly and multi-day forecast |
| `POST /api/ai/chat` | Context-aware assistant (English, Hindi, Hinglish) |
| `POST /api/ai/day-plan` | Structured personalized daily schedule |
| `POST /api/ai/indoor-guide` | Personalized indoor air guide from questionnaire |
| `POST /api/ai/eco-alternatives` | Personalized Eco Swap recommendations |
| `POST /api/impact/simulate` | Deterministic emissions comparison + AI explanation |

---

## Environmental Data & Calculation Methodology

- **AQI Standard**: Uses **US EPA AQI** (`us_aqi` from Open-Meteo). Does not mix US, European, or Indian NAQI thresholds.
- **Emission Factors**: Defined in `server/src/config/emissionFactors.ts` using UK DESNZ/DEFRA passenger transport averages and ICCT/TERI urban India benchmarks.
- **Limitations**: City-scale AQI may differ from street-level air near busy roads. Personal CO₂e savings do not directly map to measurable city-wide AQI changes. Green Score (0–100) is a habit-engagement metric, not a clinical health score.

---

## Testing & Production Build

```bash
# Backend unit & integration tests (10 tests)
npm test

# TypeScript check (both apps)
npm run typecheck

# Production build + run on a single server
npm run build
PORT=5050 npm start
```

In production, Express serves both `/api/*` routes and the compiled `client/dist` static bundle on `PORT`.

---

## Performance Notes

- **Low Graphics Mode**: Available in Settings — disables 3D scenes and uses 2D fallback cards instead, for devices without WebGL or reduced-motion preferences.
- **Lazy Loading**: All 3D scene components are React.lazy + Suspense loaded, so they don't block the main app bundle.
- **InstancedMesh**: Pollution particles use Three.js InstancedMesh for GPU-efficient rendering.
- **Adaptive DPR**: Scenes cap device pixel ratio to 1.5 on mobile to reduce GPU load.
- **Chunk Splitting**: Three.js vendor chunk split separately from main bundle for better cache utilization.
