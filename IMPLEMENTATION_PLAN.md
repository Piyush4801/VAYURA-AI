# IMPLEMENTATION_PLAN.md — VAYURA AI

## 1. Repository Structure
```
VAYURA AI/
├── .env.example
├── .gitignore
├── package.json              # Root workspace scripts (dev, build, start, test)
├── PROJECT_CONTEXT.md
├── IMPLEMENTATION_PLAN.md
├── README.md
├── DEMO_SCRIPT.md
├── server/
│   ├── package.json
│   ├── tsconfig.json
│   └── src/
│       ├── index.ts
│       ├── app.ts
│       ├── config/
│       │   ├── env.ts
│       │   └── emissionFactors.ts
│       ├── middleware/
│       │   ├── errorHandler.ts
│       │   ├── rateLimit.ts
│       │   └── validate.ts
│       ├── routes/
│       │   ├── health.ts
│       │   ├── environment.ts
│       │   ├── ai.ts
│       │   └── impact.ts
│       ├── schemas/
│       │   ├── environment.ts
│       │   ├── ai.ts
│       │   └── impact.ts
│       ├── services/
│       │   ├── cacheService.ts
│       │   ├── aqiService.ts
│       │   ├── geocodingService.ts
│       │   ├── airQualityService.ts
│       │   ├── emissionsService.ts
│       │   └── geminiService.ts
│       └── data/
│           └── demoScenario.ts
└── client/
    ├── package.json
    ├── tsconfig.json
    ├── vite.config.ts
    ├── tailwind.config.ts
    ├── index.html
    └── src/
        ├── main.tsx
        ├── App.tsx
        ├── index.css
        ├── types/index.ts
        ├── lib/
        │   ├── api.ts
        │   ├── aqi.ts
        │   ├── storage.ts
        │   └── utils.ts
        ├── context/AppContext.tsx
        ├── components/
        │   ├── ui/ (Card, Button, Badge, Input, Select, Switch, Tabs, Skeleton, Tooltip)
        │   ├── layout/ (AppShell, Sidebar, TopBar, MobileNav)
        │   └── shared/ (AqiGauge, StatusBadge, DemoBanner, ErrorState)
        └── pages/
            ├── LandingPage.tsx
            ├── OverviewPage.tsx
            ├── AssistantPage.tsx
            ├── DayPlannerPage.tsx
            ├── IndoorGuidePage.tsx
            ├── EcoAlternativesPage.tsx
            ├── ImpactSimulatorPage.tsx
            ├── CommunityMapPage.tsx
            ├── MyImpactPage.tsx
            └── SettingsPage.tsx
```

## 2. API Endpoints
- `GET /api/health` — Service health, Gemini configuration status, cache stats.
- `GET /api/geocode?q=...` — Open-Meteo Geocoding API proxy with caching.
- `GET /api/air-quality?lat=...&lon=...&city=...` — Combined current + hourly + daily Open-Meteo Air Quality & Weather data, explicitly tagged with `us_aqi` standard, source, and timestamp.
- `GET /api/forecast?lat=...&lon=...` — Hourly/multi-day AQI & weather forecast.
- `POST /api/ai/chat` — Context-aware Gemini chat (English, Hindi, Hinglish) with deterministic fallback.
- `POST /api/ai/day-plan` — Structured JSON Smart Day Planner with Zod validation & deterministic fallback.
- `POST /api/ai/indoor-guide` — Structured JSON Indoor Air Quality Guide based on household questionnaire.
- `POST /api/ai/eco-alternatives` — Personalized Smart Eco Swap recommendations.
- `POST /api/impact/simulate` — Deterministic emissions comparison + Gemini qualitative explanation.

## 3. Verification Plan
- Backend unit & integration tests using Node's built-in test runner (`tsx --test`) or Vitest:
  - AQI classification tests (US AQI thresholds)
  - Emissions calculation unit tests (deterministic math, zero-distance, carpool occupancy)
  - Zod schema & Gemini response validation tests
  - API endpoint integration tests (supertest / fetch against Express app) including invalid inputs and fallback behavior
- Frontend TypeScript check (`tsc --noEmit`) and Vite production build (`npm run build`).
- Live runtime check of backend + frontend serving.

## 4. Three.js Integration Plan
- `client/src/utils/aqiVisualMapping.ts` — Maps US AQI to conceptual fog density, particle count, haze color, and lighting mood (explicitly illustrative, not physical dispersion).
- `client/src/utils/scenePerformance.ts` — Adaptive DPR, particle budgets for Low Graphics Mode / mobile.
- `client/src/hooks/useWebGLSupport.ts`, `client/src/hooks/useReducedMotion.ts`, `client/src/hooks/useAirQualityScene.ts`.
- `client/src/components/three/`:
  - `SceneFallback.tsx` — Graceful non-WebGL / Low Graphics fallback.
  - `CityBuildings.tsx`, `CityRoads.tsx`, `CityVehicles.tsx`, `CityVegetation.tsx`, `PollutionParticles.tsx`, `AtmosphericFog.tsx`, `SceneLighting.tsx`, `CameraController.tsx`, `CityScene.tsx`
  - `AirQualityScene.tsx` — Live AQI-driven city + clickable Pollution Source Explorer hotspots.
  - `IndoorHouseScene.tsx`, `IndoorHotspots.tsx` — Cutaway 3D house with room focus and interactive toggles.
  - `ImpactComparisonScene.tsx` — Before/after 3D commute comparison scene.
  - `AssistantOrb.tsx` — Lightweight reactive orb for AI Assistant.
  - `EarthGlobe.tsx` — Interactive 3D globe with real/demo city markers.
