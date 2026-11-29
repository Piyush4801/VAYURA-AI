# VAYURA AI — 90-Second Hackathon Demo Script

> **URL**: `http://localhost:5050` (production) or `http://localhost:5173` (dev)
> **Tip**: Enable Winter Smog Demo Mode in Settings for a compelling AQI demonstration without needing an API key.

---

## 90-Second Presentation Flow

### 1. **0:00 – 0:15 | Cinematic 3D Landing Page**
- Open VAYURA AI.
- The 3D miniature city appears with atmospheric fog and animated pollution particles.
- **Slowly scroll** to trigger the GSAP ScrollTrigger sequence:
  - Section 1 — *"The air around us is changing"* — smog particles build up in the city.
  - Section 2 — Camera zooms into floating AQI data panels.
  - Section 3 — Residential neighbourhood with Day Planner + Indoor Guide highlights.
  - Section 4 — Conceptual before/after transition (conventional vs. sustainable city).
  - Section 5 — CTA: *"Your next decision matters."*
- Click **Explore My Air Quality** to enter the app.

---

### 2. **0:15 – 0:30 | AQI Dashboard + 3D City Scene (Overview)**
- Select **New Delhi** (or toggle **Winter Smog Demo** in Settings).
- Point out:
  - Animated US EPA AQI gauge + PM2.5/PM10/NO₂/CO breakdown
  - 18-hour hourly forecast chart
  - Family precaution section (Child + Elderly profiles)
- Scroll to the **AQI-Reactive 3D City** — notice how fog density and pollution particles match the AQI category.
- Click a **Pollution Source hotspot** (e.g., the factory icon) to see source contribution info.

---

### 3. **0:30 – 0:45 | Smart AI Day Planner**
- Navigate to **Smart Day Planner**.
- Set commute to `Private Car (Solo)`, click **Generate Smart Day Plan**.
- Show how VAYURA AI:
  - Shifts morning outdoor exercise indoors.
  - Highlights a lower-AQI afternoon window for safe outings.
  - Provides fallback actions if conditions worsen.

---

### 4. **0:45 – 1:00 | Indoor Air Guide + 3D House Explorer**
- Open **Indoor Air Guide**.
- Toggle questionnaire options: gas cooking, incense, near busy road.
- Scroll up to the **Interactive 3D Cutaway House**:
  - Click room toggles (Ventilation, Air Purifier, Plants, Smoking, Cooking).
  - Watch the room highlight and camera angle update with each toggle.
- Generate AI recommendations — point out that all suggestions are cost-tier labelled (Free / Low-cost / Investment).

---

### 5. **1:00 – 1:15 | AI Assistant + Reactive Orb**
- Open **AI Assistant**.
- Notice the animated 3D orb — it pulses in *idle* state.
- Ask: *"Should my elderly parents go for a morning walk today?"*
- Watch the orb transition through: **idle → typing → processing → done**.
- Show the structured response with exposure vs. emissions guidance, in Hinglish if desired.

---

### 6. **1:15 – 1:25 | Impact Simulator + Before/After 3D Scene**
- Open **Impact Simulator**.
- Compare `Private Car (Solo)` vs. `Metro / Urban Rail` for 20 km daily.
- Drag the **Before/After slider** in the 3D scene — vehicles animate between two environments.
- Highlight the deterministic weekly CO₂e, PM2.5, NOx, and cost savings with the transparent methodology disclaimer.

---

### 7. **1:25 – 1:30 | Community Map + 3D Globe**
- Open **Community Map** — Leaflet map with AQI markers for multiple cities.
- Scroll down to see the **rotating 3D Earth Globe** with lat/lon city markers.
- End with: *"VAYURA AI turns pollution awareness into practical, measurable daily action for urban families."*

---

## Key Talking Points

| Claim | Evidence |
|---|---|
| Real data, not invented | Open-Meteo Air Quality API, clearly labeled US EPA AQI standard |
| AI that explains, doesn't fabricate | Gemini generates explanations; deterministic emission factors used for all numbers |
| Genuinely 3D + interactive | Six R3F scenes: CityScene, AirQualityScene, IndoorHouseScene, ImpactComparisonScene, AssistantOrb, EarthGlobe |
| Responsible AI | Non-medical disclaimer on all health guidance; conceptual label on all 3D scenes; demo mode clearly labeled |
| Hackathon-ready | 10/10 backend tests pass, TypeScript clean, production build in <10s |
