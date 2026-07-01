# Mavboard

A static monitoring dashboard with a Python FastAPI backend proxy.

## Structure

```
mavboard/
├── frontend/   Vite + React + TypeScript + Tailwind + Recharts
└── backend/    FastAPI + httpx + pandas
```

## Setup

### Frontend

```bash
cd frontend
npm install
npm run dev        # http://localhost:5173
```

### Backend

```bash
cd backend
cp .env.example .env   # add your secrets
pip install -r requirements.txt
uvicorn main:app --reload  # http://localhost:8000
```

## Adding Endpoints

All configuration lives in two files — edit both via PR to add a new widget.

### 1. `backend/config.py` — define _how_ to fetch

```python
HEALTH_ENDPOINTS["prod-api"] = HealthEndpoint(
    id="prod-api",
    url="https://api.example.com/health",
)

METRIC_ENDPOINTS["active-users"] = MetricEndpoint(
    id="active-users",
    url="https://api.example.com/stats",
    headers={"Authorization": "Bearer ${MY_API_KEY}"},  # reads from .env
)

DATA_ENDPOINTS["traffic"] = DataEndpoint(
    id="traffic",
    url="https://example.com/traffic.csv",
    type="csv",
)
```

### 2. `frontend/src/config.ts` — define _what_ to display

```typescript
HEALTH_ENDPOINTS.push({ id: 'prod-api', label: 'Production API', description: 'Main REST API' })

METRIC_ENDPOINTS.push({ id: 'active-users', label: 'Active Users', jsonPath: 'count', unit: 'users' })

CHART_ENDPOINTS.push({
  id: 'traffic',
  label: 'Daily Traffic',
  xKey: 'date',
  yKeys: [{ key: 'visits', color: '#6366f1', label: 'Visits' }],
  chartType: 'area',
})
```

> IDs must match between both files.

### Table widget + JSON arrays

For tabular data from a CSV or a JSON endpoint whose records are nested inside an object, use `DATA_ENDPOINTS` with the optional `json_record_path`:

```python
# backend/config.py
DATA_ENDPOINTS["users"] = DataEndpoint(
    id="users",
    url="https://api.example.com/users",
    type="json",
    json_record_path="data.items",  # navigates resp["data"]["items"] to reach the array
)
```

```typescript
// frontend/src/config.ts
TABLE_ENDPOINTS.push({ id: 'users', label: 'Users' })
```

## Widget Types

| Widget | Backend config | Frontend config |
|---|---|---|
| **Health** (UP/DOWN badge) | `HEALTH_ENDPOINTS` | `HEALTH_ENDPOINTS` |
| **Metric** (big number) | `METRIC_ENDPOINTS` | `METRIC_ENDPOINTS` + `jsonPath` |
| **Chart** (line/bar/area) | `DATA_ENDPOINTS` | `CHART_ENDPOINTS` |
| **Table** (rows + columns) | `DATA_ENDPOINTS` | `TABLE_ENDPOINTS` |

## CORS

The FastAPI backend acts as a **proxy** — the browser only ever calls `localhost:8000`, never the external service directly. This means:

- **CORS is never an issue.** Server-side `httpx` requests are not subject to browser CORS restrictions.
- **API keys stay server-side.** They are never exposed to the browser or bundled into the frontend.

## API Keys / Secrets

Store secrets in `backend/.env` and reference them in any header value with `${VAR_NAME}`. The backend expands these at request time.

```bash
# backend/.env  — never commit this file
FRONTEND_URL=https://your-deployed-mavboard.com

MY_API_KEY=secret123
BEARER_TOKEN=abcdef
```

```python
# backend/config.py
METRIC_ENDPOINTS["active-users"] = MetricEndpoint(
    id="active-users",
    url="https://api.example.com/stats",
    headers={"Authorization": "Bearer ${BEARER_TOKEN}"},
)

HEALTH_ENDPOINTS["private-api"] = HealthEndpoint(
    id="private-api",
    url="https://api.example.com/health",
    headers={"X-API-Key": "${MY_API_KEY}"},
)
```

`backend/.env.example` is what you **do** commit — it documents variable names without real values. Anyone forking runs `cp .env.example .env` and fills in their own secrets.

## Production

### 1. Deploy the backend on Render

GitHub Pages is static-only — the FastAPI backend needs a persistent server. Render's free tier works well.

**Option A — Blueprint (recommended):**
1. Push this repo to GitHub.
2. Go to [render.com](https://render.com) → **New → Blueprint** and connect your repo.
3. Render will detect `render.yaml` and create the `mavboard-api` web service automatically.
4. In the service's **Environment** tab, set:
   - `FRONTEND_URL` = `https://<your-username>.github.io`
   - Any API key secrets your `config.py` references

**Option B — Manual:**
1. Render → **New → Web Service** → connect your repo.
2. Set **Root Directory** to `backend`.
3. Build command: `pip install -r requirements.txt`
4. Start command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
5. Add the same environment variables as above.

Once deployed, copy the service URL (e.g. `https://mavboard-api.onrender.com`) — you'll need it in the next step.

### 2. Deploy the frontend to GitHub Pages

**One-time setup in your GitHub repo:**

1. Go to **Settings → Pages** and set Source to **GitHub Actions**.
2. Go to **Settings → Secrets and variables → Actions** and add a repository secret:
   - `VITE_BACKEND_URL` = the public URL of your deployed backend (e.g. `https://my-mavboard-api.onrender.com`)

**Then just push to `main`** — the workflow at `.github/workflows/deploy.yml` builds and deploys automatically.

Your dashboard will be live at `https://<your-username>.github.io/mavboard/`.

> If you rename the repo or use a custom domain, set `VITE_BASE_PATH=/` as an additional Actions secret (or `/your-repo-name/` to match the repo name).
