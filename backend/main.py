from __future__ import annotations

import os
from io import StringIO

import httpx
import pandas as pd
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import HTMLResponse

from config import DATA_ENDPOINTS, HEALTH_ENDPOINTS, METRIC_ENDPOINTS

load_dotenv()

app = FastAPI(title="Mavboard API")

_origins = ["http://localhost:5173"]
if frontend_url := os.getenv("FRONTEND_URL"):
    _origins.append(frontend_url)

app.add_middleware(
    CORSMiddleware,
    allow_origins=_origins,
    allow_methods=["GET"],
    allow_headers=["*"],
)


def _resolve_headers(headers: dict[str, str]) -> dict[str, str]:
    """Expand ${ENV_VAR} references in header values."""
    return {k: os.path.expandvars(v) for k, v in headers.items()}

@app.get("/", response_class=HTMLResponse)
async def root():
    html_content = """<html><head><meta http-equiv="refresh" content="0; url=/docs"></head><body></body></html>"""
    return HTMLResponse(content=html_content)


@app.get("/health")
async def health():
    return {"status": "ok"}


@app.get("/api/health/{endpoint_id}")
async def check_health(endpoint_id: str):
    ep = HEALTH_ENDPOINTS.get(endpoint_id)
    if ep is None:
        raise HTTPException(404, f"Health endpoint '{endpoint_id}' not configured")

    headers = _resolve_headers(ep.headers)
    try:
        async with httpx.AsyncClient() as client:
            resp = await client.request(ep.method, ep.url, headers=headers, timeout=ep.timeout)
        return {
            "id": endpoint_id,
            "status": "up" if resp.status_code == ep.expected_status else "down",
            "status_code": resp.status_code,
        }
    except Exception as exc:
        return {"id": endpoint_id, "status": "down", "error": str(exc)}


@app.get("/api/data/{endpoint_id}")
async def fetch_data(endpoint_id: str):
    ep = DATA_ENDPOINTS.get(endpoint_id)
    if ep is None:
        raise HTTPException(404, f"Data endpoint '{endpoint_id}' not configured")

    headers = _resolve_headers(ep.headers)
    try:
        async with httpx.AsyncClient() as client:
            resp = await client.get(ep.url, headers=headers, timeout=ep.timeout)
            resp.raise_for_status()
    except Exception as exc:
        raise HTTPException(502, f"Failed to fetch data: {exc}") from exc

    if ep.type == "csv":
        df = pd.read_csv(StringIO(resp.text))
        return {
            "id": endpoint_id,
            "type": "csv",
            "data": df.to_dict(orient="records"),
            "columns": list(df.columns),
        }

    data = resp.json()
    if ep.json_record_path:
        for key in ep.json_record_path.split("."):
            data = data[key]
    columns = list(data[0].keys()) if isinstance(data, list) and data else []
    return {"id": endpoint_id, "type": "json", "data": data, "columns": columns}


@app.get("/api/metric/{endpoint_id}")
async def fetch_metric(endpoint_id: str):
    ep = METRIC_ENDPOINTS.get(endpoint_id)
    if ep is None:
        raise HTTPException(404, f"Metric endpoint '{endpoint_id}' not configured")

    headers = _resolve_headers(ep.headers)
    try:
        async with httpx.AsyncClient() as client:
            resp = await client.get(ep.url, headers=headers, timeout=ep.timeout)
            resp.raise_for_status()
    except Exception as exc:
        raise HTTPException(502, f"Failed to fetch metric: {exc}") from exc

    return {"id": endpoint_id, "data": resp.json()}
