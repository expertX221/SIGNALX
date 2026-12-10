<div align="center">

# SIGNALX

### See the signal. Weigh the risk.

A multi-agent financial research desk that brings market context, cited evidence, competing analysis, portfolio exposure, and scenario exploration into one interactive workspace.

[**Open the live app →**](https://signalx-ptup.onrender.com/)

*Research and simulation only · No personalized investment advice · No trades*

</div>

---

## What you can do

- **Explore markets** — review watchlist quotes, price history, and market context using Yahoo Finance data.
- **Compare perspectives** — Bull, Bear, Neutral, Threat Detector, and Judge roles build a more balanced research brief.
- **Trace evidence** — inspect sources behind claims and see where information is missing or uncertain.
- **Review exposure** — examine portfolio concentration and risk indicators.
- **Run scenarios** — explore hypothetical market, rates, and commodity moves without placing trades.
- **Use the interactive research desk** — navigate the existing 3D scenes, charts, and visualizations.
- **Get summaries** — use Daily Briefing and optional Voice Copilot features.

Model-backed analysis uses Gemini and Groq when their API keys are configured. If a provider is unavailable, supported research flows can fall back to clearly labelled deterministic analysis.

## How it fits together

```mermaid
flowchart LR
    U[Researcher] --> UI[React research desk]
    UI --> API[FastAPI API]
    API --> M[Yahoo Finance market data]
    API --> E[Evidence and news]
    M --> A[Research agents]
    E --> A
    A --> R[Balanced research brief]
    API --> DB[(Optional Neon PostgreSQL)]
    API --> UI
```

The React app and FastAPI service are deployed together. The backend serves the built frontend and exposes the API on the same origin. Neon PostgreSQL is optional; without it, saved reports and briefings use temporary process memory.

## Tech

| Area | Tools |
| --- | --- |
| Frontend | React, Three.js, React Three Fiber, Plotly, Framer Motion |
| Backend | Python, FastAPI, Pydantic |
| Market data | Yahoo Finance via yfinance |
| AI providers | Gemini and Groq, with labelled fallback behavior |
| Persistence | Neon PostgreSQL (optional) |
| Deployment | Render |

## Run locally

Requirements: **Python 3.12** and **Node.js 20**. Open two terminals from the repository root.

### 1. Configure and start the API

**Windows PowerShell:**

```powershell
cd signalx/backend
py -3.12 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
Copy-Item .env.example .env
uvicorn server:app --reload --host 127.0.0.1 --port 8001
```

**macOS / Linux:**

```bash
cd signalx/backend
python3.12 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
cp .env.example .env
uvicorn server:app --reload --host 127.0.0.1 --port 8001
```

### 2. Start the frontend

In a second terminal:

```bash
cd signalx/frontend
```

Copy `.env.example` to `.env`, then install and start:

```bash
npm install --legacy-peer-deps
npm start
```

Open [http://localhost:3000](http://localhost:3000). The API documentation is at [http://localhost:8001/docs](http://localhost:8001/docs), and the health check is at [http://localhost:8001/health](http://localhost:8001/health).

## Configure integrations

Set local secrets in `signalx/backend/.env`. In production, add them to the Render service’s environment settings. Never commit real keys.

| Variable | Needed for | Notes |
| --- | --- | --- |
| `GEMINI_API_KEY` | Bull/Judge analysis and combined chat | Without it, supported analysis can use labelled fallbacks. |
| `GROQ_API_KEY` | Bear/Threat analysis and chat | Without it, supported analysis can use labelled fallbacks. |
| `DATABASE_URL` | Persistent saved reports and briefings | Use a Neon PostgreSQL connection string. Omit for process-local storage. |
| `ELEVENLABS_API_KEY` | Voice synthesis | Optional; the app can use browser speech where available. |
| `GEMINI_MODEL`, `GROQ_MODEL` | Model selection | Optional overrides; defaults are provided. |
| `ELEVENLABS_VOICE_ID` | Voice selection | Optional; a default voice ID is provided. |

Market data is fetched independently from the model providers. Yahoo Finance coverage and delays may vary.

## Deploy to Render

The Render Blueprint is in [`signalx/render.yaml`](signalx/render.yaml). The service builds the React app, installs the FastAPI dependencies, and serves both from one web service. The deployment pins Node.js 20.19.0 and Python 3.12.7.

Connect the repository to Render using that Blueprint, then add any required provider keys and `DATABASE_URL` as environment variables. The free instance may sleep when idle, so its first request after a quiet period can take longer.

## API overview

- `GET /health` — service health
- `GET /api/status` — provider and service status
- `GET /api/overview`, `GET /api/symbols` — overview and symbol search
- `GET /api/market/{symbol}` — price history and technical indicators
- `GET /api/debate/{symbol}`, `GET /api/evidence/{symbol}` — analysis and supporting evidence
- `POST /api/chat` — research chat
- `POST /api/portfolio/analyze` — portfolio risk review
- `GET /api/briefing` and report/briefing routes — saved research

See [`signalx/README.md`](signalx/README.md) for implementation notes and additional API details.

## Responsible use

SIGNALX is an educational research and simulation tool. Market data can be delayed or incomplete, and AI-generated analysis can be wrong. Treat outputs as prompts for further research, verify important claims against primary sources, and do not use the app as personalized financial advice. SIGNALX does not connect to a brokerage or place trades.
