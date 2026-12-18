# FoodTrust — Swiggy Food for Thought 2.0

**Tagline:** Affordable food. Informed choices. Better standards.

FoodTrust is a food-transparency and restaurant-improvement feature designed for college students using Swiggy. It helps students make informed decisions when choosing affordable restaurants through accessible food-safety information, and helps restaurants identify recurring food-quality problems using AI-assisted complaint analysis.

## Core Product Pillars

1. **Verified Food Transparency**
2. **AI-Assisted Food Quality Intelligence**
3. **Restaurant Improvement**

## Repository Structure

```text
.
├── frontend/          # React + Vite + Tailwind CSS + React Router application
├── backend/           # Python + FastAPI backend API
├── docs/              # Architecture, research, and competition documentation
├── .env.example       # Environment variable template
└── .gitignore         # Git ignore rules
```

## Quick Start (Layer 1 Foundation)

### Backend (FastAPI)

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

Health check: `GET http://localhost:8000/health` or `GET http://localhost:8000/api/health`

### Frontend (React + Vite)

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at `http://localhost:5173`.
