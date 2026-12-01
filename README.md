# DisasterAI — Intelligent Disaster Assessment & Response System

An Agentic AI-powered geospatial disaster assessment and emergency response platform built for the **PromptWars × TechSpark** problem statement.

## Architecture

- **Frontend**: React 18, Vite, TypeScript, Tailwind CSS, Leaflet, Recharts, Lucide React
- **Backend**: FastAPI (`backend/main.py`) with modular Python AI/ML adapters (`YOLODisasterDetector`), WGS84 georeferencing (`pixel_bbox_to_gps`), and a 7-agent orchestrator (`get_pipeline_stages`)

## Implemented Pages & Capabilities

1. **Dashboard** (`src/pages/DashboardPage.tsx`) — Situation brief, KPI cards, featured live Leaflet map, emergency alerts, immediate actions, sector severity chart, and recent activity.
2. **Disaster Map** (`src/pages/DisasterMapPage.tsx`) — Interactive Leaflet map with street/satellite/terrain layers, bounding boxes, flood polygons, road status polylines, hospitals/shelters, class & severity filters, GPS coordinate readout, and right-side object telemetry inspector.
3. **Image & Video Analysis** (`src/pages/AnalysisPage.tsx`) — Drag-and-drop upload for satellite images, UAV images, and UAV video, multi-temporal pre/post comparison toggle, bounding-box overlay viewer, and live FastAPI CV endpoint integration.
4. **Damage Assessment** (`src/pages/DamageAssessmentPage.tsx`) — Low / Moderate / Severe / Critical classification tiers, infrastructure & accessibility metrics, multi-temporal progression chart, and damage distribution map.
5. **AI Recommendations** (`src/pages/RecommendationsPage.tsx`) — Prioritized rescue, evacuation, corridor routing, and supply cards with approval/dispatch actions and nearby facility occupancy.
6. **Agent Workflow** (`src/pages/AgentWorkflowPage.tsx`) — Interactive 7-agent pipeline visualization (Data Collection → Image Processing → Object Detection → Georeferencing → Damage Assessment → Geospatial Intelligence → Response Planning).
7. **Reports** (`src/pages/ReportsPage.tsx`) — Searchable, filterable detection log with detail modal and CSV + GeoJSON exports.
8. **Mission History** (`src/pages/MissionHistoryPage.tsx`) — Multi-mission archive with one-click mission switching.
9. **Settings** (`src/pages/SettingsPage.tsx`) — FastAPI backend health check, CV model selector, confidence threshold, and edge/embedded runtime configuration.

## Running Locally

### Frontend

```bash
npm install
npm run dev
```

### Backend (Optional for Live CV Inference)

```bash
python -m venv .venv
.venv\Scripts\activate
pip install -r backend/requirements.txt
uvicorn backend.main:app --reload --port 8000
```

Set `DISASTERAI_MODEL_PATH` to a trained Ultralytics YOLO `.pt` or `.onnx` weights file to activate live computer vision inference on uploaded media.
