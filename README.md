# Git-History Time Traveller

**AI-Generated Code Risk Detection System**

A demo-ready web application that analyzes git history to detect AI-generated code risk over time, visualized with an interactive heatmap and timeline.

---

## What It Does

- Parses git commit history and scores each commit for AI-generation probability
- Uses heuristic signals: large diffs, AI tool keywords, batch refactors, late-night commits
- Aggregates risk scores per **file** and per **week**
- Shows a **D3 treemap heatmap** (blue → yellow → red) for file-level risk
- Shows a **timeline chart** of AI adoption over the project's history
- Ranks the **top 5 highest-risk files** in a sortable table
- Optionally uses Google Gemini API for richer explanations (no key required)

---

## Project Structure

```
project-root/
├── backend/
│   ├── main.py          # FastAPI app
│   ├── git_parser.py    # GitPython repo parser
│   ├── ai_detector.py   # Heuristic scoring + optional LLM
│   ├── aggregator.py    # File & timeline aggregation
│   ├── demo_data.json   # Pre-analyzed demo dataset
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── components/
│   │   │   ├── Heatmap.jsx    # D3 treemap
│   │   │   ├── Timeline.jsx   # D3 area chart
│   │   │   └── RiskTable.jsx  # Top-5 table
│   │   ├── api.js
│   │   └── index.css
│   └── package.json
│
└── README.md
```

---

## Running the Backend

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

API available at `http://localhost:8000`

**Optional:** Set `GEMINI_API_KEY` in your environment for AI-generated explanations.

---

## Running the Frontend

```bash
cd frontend
npm install
npm run dev
```

App available at `http://localhost:5000`

---

## 2-Minute Demo Script

1. Open `http://localhost:5000` in your browser
2. (Optional) enter the path to a local git repository on the server and click **Analyze Repo**
3. Alternatively click **"Load Demo Repository"** to use precomputed sample data
4. Use the "How this works" box at the top to remind judges of the heuristic rules
5. Point at the red tiles in the heatmap — "This file `src/auth/oauth.py` has a 91% AI probability"
6. Hover over tiles to see tooltips explaining *why* each file was flagged
7. Scroll down to the timeline — "You can see AI tool adoption spiking in Q2 2024"
8. Point at the Top 5 table — "These are the files needing the most human review"

---

## AI Detection Heuristics

| Signal | Weight |
|--------|--------|
| AI tool keyword in commit message | +45% |
| Batch refactor language | +15% |
| Message > 200 chars | +20% |
| Lines added > 500 | +25% |
| Files changed > 10 | +15% |
| Committed 0–4 AM | +10% |
| Large add, tiny delete ratio | +10% |

Scores are capped at 1.0.
