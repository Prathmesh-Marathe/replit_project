# Git-History Time Traveller

## Overview
A hackathon-style web application that analyzes git commit history to detect AI-generated code risk. Visualizes findings with a D3.js treemap heatmap, timeline chart, and ranked risk table.

## Architecture

### Backend (Python / FastAPI)
- Port: **8000**
- Entry: `backend/main.py`
- `ai_detector.py` — heuristic scoring (0.0–1.0) per commit
- `git_parser.py` — GitPython repo walker
- `aggregator.py` — rolls up scores per file and per week
- `demo_data.json` — pre-analyzed dataset (20 files, 15 timeline points)
- Optional: Set `GEMINI_API_KEY` env var for LLM-enhanced explanations

### Frontend (React 18 / Vite)
- Port: **5000** (proxies `/api` → `localhost:8000`)
- Entry: `frontend/src/main.jsx`
- `App.jsx` — single-page layout: header, heatmap, timeline, table
- `components/Heatmap.jsx` — D3 treemap, blue→yellow→red color scale
- `components/Timeline.jsx` — D3 area + line chart, weekly buckets
- `components/RiskTable.jsx` — top-5 risk file table with score bars
- `api.js` — fetch wrappers for `/demo-data`, `/files`, `/timeline`

## API Endpoints
- `GET /` — health check
- `GET /demo-data` — full pre-analyzed dataset
- `GET /files?repo_path=` — file-level AI risk (demo if no path)
- `GET /timeline?repo_path=` — weekly AI risk timeline (demo if no path)
- `GET /analyze?repo_path=` — full analysis of a local repo

## Running
- Backend: `cd backend && uvicorn main:app --reload --port 8000`
- Frontend: `cd frontend && npm run dev` (serves on port 5000)

## Dependencies
- Python: fastapi, uvicorn[standard], gitpython
- Node: react, react-dom, d3, vite, @vitejs/plugin-react
