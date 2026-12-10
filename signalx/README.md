# SIGNALX · multi-agent financial research desk

SIGNALX combines market intelligence, cited evidence, five-agent analysis, portfolio exposure review, and hypothetical scenario exploration. The supplied React design, 3D scenes, cursor, transitions, and visual styles are retained. The AI chat is a separate option inside the existing More menu.

## What is connected

- **Market data:** Yahoo Finance via yfinance. Real ticker history feeds the watchlist, Overview, Market chart, Evidence, portfolio price review, and agent context. API chart rows include OHLCV, SMA 20, SMA 50, and rolling volatility for the existing Plotly chart.
- **Five research agents:** Bull uses Gemini; Bear uses Groq; Neutral computes descriptive indicators in Python; Threat Detector uses Groq; Judge weighs the cases with Gemini. Agents cite only evidence IDs provided in their research packet. Missing or unavailable model providers use an explicitly labelled deterministic fallback.
- **AI Chat:** a separate More-menu view with optional selected-symbol market context. If both provider keys are present, Gemini and Groq draft answers independently and Gemini combines them. If only one key is configured, chat uses that provider.
- **Database:** Neon PostgreSQL stores saved reports and briefings when DATABASE_URL is set. Without it, save/history functions use temporary process memory.
- **Charts and visuals:** the existing frontend Plotly charts and 3D scenes remain. Market chart controls include 1D, 1W, 1M, 3M, 6M and 1Y, with line, candlestick, volume, SMA and volatility options.

## Local setup

Use Python 3.11+ and Node.js. Install Yarn Classic with Corepack, or use the included Yarn lockfile with Yarn 1.22.22.

Backend:

    cd backend
    py -m venv .venv
    .\.venv\Scripts\Activate.ps1
    pip install -r requirements.txt
    Copy-Item .env.example .env
    uvicorn server:app --reload --port 8001

Frontend, in a second terminal:

    cd frontend
    corepack yarn install --frozen-lockfile
    Copy-Item .env.example .env
    corepack yarn start

The frontend runs at localhost:3000 and calls the backend at localhost:8001. Interactive API docs are at localhost:8001/docs.

## Configure model keys and Neon

Put secrets in backend/.env for local use, or use Render environment settings after deployment:

- GEMINI_API_KEY for the Bull and Judge agents.
- GROQ_API_KEY for the Bear and Threat Detector agents.
- DATABASE_URL for the Neon pooled PostgreSQL connection string.
- GEMINI_MODEL and GROQ_MODEL may be changed to model IDs enabled for your accounts.

Keys are only read by FastAPI and are never included in frontend JavaScript. No provider keys are needed to load yfinance market data. Without model keys, the research report still includes five roles with deterministic fallback labels; chat shows a setup response.

## Deploy the full site to Render

The included render.yaml builds the React frontend and FastAPI backend together. FastAPI serves the generated React build and the API from one Render service, so the frontend can use the same origin and no cross-origin configuration is required. Create a Render Blueprint from this repository, then add GEMINI_API_KEY, GROQ_API_KEY, and DATABASE_URL in the service environment.

Render Free may sleep while idle and take time to wake on the first request. Neon is used for durable saved reports and briefings; the Render filesystem is not used for persistence.

## Market-data notes

yfinance fetches data from Yahoo Finance. The API returns provider and fetch timestamps; exchange delay and coverage depend on Yahoo Finance. The chart supports daily and intraday intervals as returned by that provider. For the public demo, confirm the event's display terms with the organizers.

News cards use headline metadata returned by yfinance and link to the original publisher. SIGNALX does not archive full article text. Indicator calculations are historical descriptions. Scenario weights are generated from the agent discussion and are not calibrated predictions.

## API endpoints

- GET /health
- GET /api/status
- GET /api/symbols
- GET /api/overview
- GET /api/market/{symbol}?range=3M
- GET /api/debate/{symbol}?horizon=1m
- GET /api/evidence/{symbol}
- POST /api/chat
- POST /api/portfolio/analyze
- GET /api/briefing
- POST, GET and DELETE /api/briefings
- POST /api/reports

SIGNALX is for financial research and simulation. It does not place trades.
