# PROJECT_CONTEXT.md — VAYURA AI

## Official Hackathon Problem Statement
- **Event**: PromptWars Virtual
- **Challenge 6**: Urban Air Quality Assistant
- **Brief**: Create a GenAI-powered assistant that helps families and communities navigate severe winter smog and urban air pollution. The application should suggest low-emission daily routines, indoor air quality hacks, and sustainable alternatives tailored to their location and lifestyle, while clearly explaining the direct impact of their choices.

## Product Vision
VAYURA AI ("Breathe Better. Live Smarter.") transforms environmental data into understandable, personalized actions for Indian urban communities and global locations where data is available. It answers five fundamental questions:
1. How polluted is the air around me?
2. How should I plan my day according to current air quality?
3. How can I improve the air quality inside my home?
4. What sustainable alternatives can I adopt?
5. How do my daily choices contribute to reducing pollution or exposure?

## Architecture Overview
- **Monorepo / Unified Deployment**:
  - `server/` — Node.js + Express + TypeScript backend API (Zod validation, rate limiting, in-memory TTL caching, Open-Meteo Air Quality / Weather / Geocoding integration, Google Gemini API structured JSON + chat, deterministic emissions calculation engine). Also serves the built frontend static bundle in production.
  - `client/` — React + Vite + TypeScript + Tailwind CSS + shadcn/ui-style components + Lucide icons + Framer Motion + Recharts + Leaflet/OpenStreetMap.
- **Storage**: `localStorage` for user preferences, family profiles, daily plan completion, indoor questionnaire, eco-swaps, and habit-engagement Green Score history.

## Core Engineering & Scientific Integrity Rules
- Clearly identify the AQI standard used (Open-Meteo provides US AQI `us_aqi` and European AQI `european_aqi`; we use US AQI explicitly and never mislabel it as Indian NAQI).
- Never present simulated or stale data as real-time observations. Demo Mode (severe winter smog in Delhi) is explicitly labeled as simulated.
- Deterministic emissions calculations in `server/src/config/emissionFactors.ts` with documented sources, units, and assumptions. Gemini never invents emission factors.
- Distinguish CO2 emissions from local air pollutants (PM2.5, NO2) and never convert personal CO2 savings into city AQI changes.
- Green Score (0–100) is explicitly a habit-engagement score, not a clinical health score or air quality measurement.
- No medical diagnoses, medication advice, or guaranteed health outcomes.

## Execution Priorities
1. Phase 1: Scaffold, premium UI shell, location search, real Open-Meteo air quality & weather integration.
2. Phase 2: Gemini AI assistant (EN/HI/Hinglish), Smart AI Day Planner, Indoor Air Quality Guide.
3. Phase 3: Eco Alternatives (Smart Eco Swap), What-If Environmental Impact Simulator, Family Profiles.
4. Phase 4: Community Air Quality Map (Leaflet + OSM), My Environmental Impact & Community Action, UI polish.
5. Phase 5: Automated tests (API, Zod/Gemini validation, AQI classification, emissions unit tests, build verification), README.md, DEMO_SCRIPT.md.

## Three.js & Interactive 3D Extension
- **Libraries**: `three`, `@react-three/fiber` (v8 for React 18 compatibility), `@react-three/drei` (v9), `gsap` (with `ScrollTrigger`).
- **3D Experiences**:
  1. **Cinematic 3D Landing & Scroll Storytelling**: Full-screen procedural miniature city with GSAP ScrollTrigger transitions across 5 narrative sections ("See the Air. Change Your Tomorrow." → "The air around us is changing." → Understand Your Environment → Smarter Daily Decisions → Small Choices, Meaningful Impact → "Your next decision matters.").
  2. **Live AQI-Powered 3D City Dashboard (`AirQualityScene`)**: Conceptual miniature city reacting to US AQI (particle density, atmospheric fog, lighting) with orbit/zoom/reset, pause, fullscreen, toggle pollution, and clickable Pollution Source Explorer hotspots.
  3. **Interactive 3D Indoor Air Quality Explorer (`IndoorHouseScene`)**: Isometric cutaway house with selectable rooms (Living Room, Bedroom, Kitchen), interactive hotspots (gas stove, exhaust fan, windows, incense, air purifier, dust), animated airflow/particle indicators, and toggles synced to the household questionnaire.
  4. **Interactive 3D What-If Simulator (`ImpactComparisonScene`)**: Miniature city with before/after vehicle distribution and comparison slider linked to deterministic CO₂e/PM2.5/NOx calculations.
  5. **AI Assistant Atmospheric Orb (`AssistantOrb`)**: Lightweight reactive 3D orb responding to idle, typing, processing, completed, and error states.
- **Performance & Accessibility**: Instanced meshes, adaptive DPR, lazy-loaded 3D canvases, Low Graphics Mode in Settings, reduced-motion support, and clean WebGL-unavailable fallbacks.
