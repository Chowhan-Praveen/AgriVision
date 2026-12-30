# AgriVision AI — Deployment & Production Readiness Guide

## Architecture Overview

| Service | Stack | Local Port |
|---------|-------|------------|
| Frontend (PWA) | React 19 + TypeScript + Vite + Tailwind CSS + Leaflet + Recharts | `5173` |
| Backend API | Spring Boot 3.3.5 + Security/JWT + JPA + Flyway + WebSocket | `8080` |
| AI/ML Service | Python 3.12 + FastAPI | `8000` |
| Database | PostgreSQL 16 + PostGIS 3.4 (Docker/prod) or H2 (`local` profile) | `5432` |

## Feature Provenance Matrix (Honest Data Status)

| Module | Status | Source / Notes |
|--------|--------|----------------|
| Weather & 7-Day Forecast | **LIVE** | Open-Meteo API (`GET /api/weather/live`, no API key required); offline fallback labeled `DEMO`. |
| Market Road Distance | **LIVE / ESTIMATED** | OSRM driving route when reachable (`OSRM_ROAD_ROUTE`), explicit `Haversine × 1.28` fallback (`ESTIMATED_ROAD_FACTOR`). |
| Mandi Prices | **DEMO** | Telangana APMC/e-NAM reference values (`DEMO_MANDI_REFERENCE`). Connect `DATA_GOV_IN_API_KEY` for live Agmarknet feeds. |
| Crop Recommendation | **RULE-BASED / ESTIMATED** | Multi-stage agronomic constraint filter + scoring + indicative Telangana economics (`POST /ml/crop-recommendation`). |
| Yield & Profit Prediction | **ESTIMATED** | Weather-adjusted Telangana baseline + itemized INR costs + ±15% uncertainty range (`POST /ml/yield-prediction`). |
| Disease Risk Prediction | **RULE-BASED** | Epidemiological weather-risk alerts (`POST /ml/disease/risk`) — never a confirmed diagnosis. |
| Leaf Disease Vision Model | **MOCK** | `MockPredictor` active until a trained PlantVillage `.pt` checkpoint is supplied via `MODEL_PATH`. |
| Historical & Current Crop Mapping | **DEMO** | 5-year Telangana dataset (`2021–2025`) & placeholder polygons labeled `DEMO`. Sentinel-2 STAC workflow documented in `ai-service/app/services/satellite_pipeline.py`. |
| AI Agricultural Assistant | **RAG (LOCAL KB)** | Grounded English/Telugu Telangana agronomy KB (`POST /assistant/chat`) with voice input & TTS. Optional LLM via `GEMINI_API_KEY` or `OPENAI_API_KEY`. |

## Database & Migrations (PostgreSQL + PostGIS)

```bash
docker compose up -d
```

Flyway migrations run automatically on startup against PostgreSQL (`prod`/default profile):
- `V1__init_postgis_extensions.sql` — enables PostGIS
- `V2__farmer_profile_soil_schema.sql` — farmer profile (`state/district/mandal/village/language`), farm/field boundaries, `soil_reports`, `GIST` indexes
- `V3__crop_intelligence_schema.sql` — `historical_crop_data`, `crop_classifications`, `GIST` indexes

For local development without Docker:
```bash
cd backend
mvn spring-boot:run -Dspring-boot.run.profiles=local
```

## Required Production Environment Variables

### Backend (Spring Boot)
- `POSTGRES_DB=agrivision`
- `POSTGRES_USER=postgres`
- `POSTGRES_PASSWORD=<strong-secret>`
- `JWT_SECRET=<at-least-256-bit-random-secret>` (NEVER use the dev default in prod)
- `agrisense.ai-service-url=https://<your-ai-service-domain>`
- `agrisense.cors.allowed-origins=https://<your-frontend-domain>`

### Frontend (Vercel / Static Host)
- `VITE_API_URL=https://<your-backend-domain>/api`
- `VITE_WS_URL=https://<your-backend-domain>/ws`

### AI Service (FastAPI)
- `MODEL_PATH=/path/to/plantvillage_model.pt` *(optional)*
- `GEMINI_API_KEY=...` or `OPENAI_API_KEY=...` *(optional, for live LLM generation)*
- `LOG_LEVEL=INFO`

### Optional External Data Keys
- `DATA_GOV_IN_API_KEY` — for live Agmarknet / e-NAM mandi price ingestion.
- Google Earth Engine credentials — only if choosing GEE over Microsoft Planetary Computer STAC.

## Production Deployment Steps
1. **Database:** Provision managed PostgreSQL 16 with the `postgis` extension enabled.
2. **AI Service:** Deploy `ai-service/` (`uvicorn app.main:app --host 0.0.0.0 --port 8000`) behind HTTPS.
3. **Backend:** Build `mvn clean package -DskipTests` and deploy the JAR to your cloud host with env vars above. Flyway runs automatically on boot.
4. **Frontend (PWA):** Deploy `frontend/` to Vercel (build command: `npm run build`, output: `dist/`). HTTPS enables PWA installation and service worker caching (`public/sw.js`).
5. **Verify:** Check `/health` on AI service, `/api/weather/live` on backend, and PWA installability in Chrome DevTools → Application → Manifest.
