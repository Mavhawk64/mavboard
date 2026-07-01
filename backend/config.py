from __future__ import annotations

from dataclasses import dataclass, field
from typing import Literal


@dataclass
class HealthEndpoint:
    id: str
    url: str
    method: str = "GET"
    expected_status: int = 200
    timeout: float = 5.0
    headers: dict[str, str] = field(default_factory=dict)


@dataclass
class DataEndpoint:
    id: str
    url: str
    type: Literal["csv", "json"] = "json"
    json_record_path: str = ""  # dot-notation path to the records array, e.g. "users" or "data.items"
    headers: dict[str, str] = field(default_factory=dict)
    timeout: float = 30.0


@dataclass
class MetricEndpoint:
    id: str
    url: str
    headers: dict[str, str] = field(default_factory=dict)
    timeout: float = 10.0


# ============================================================
# MAVBOARD BACKEND CONFIGURATION
# Edit this file (via PR) to add/remove backend endpoints.
# IDs must match the corresponding entries in frontend/src/config.ts
#
# Headers support ${ENV_VAR} substitution — store secrets in .env
# and reference them like: headers={"Authorization": "Bearer ${MY_API_KEY}"}
# ============================================================

HEALTH_ENDPOINTS: dict[str, HealthEndpoint] = {
    "dynamic-model-selection": HealthEndpoint(
        id="dynamic-model-selection",
        url="https://dynamic-model-selection.onrender.com/health",
        headers={"accept": "application/json"},
    ),
    # "prod-api": HealthEndpoint(
    #     id="prod-api",
    #     url="https://api.example.com/health",
    # ),
}

DATA_ENDPOINTS: dict[str, DataEndpoint] = {
    "apple-stock": DataEndpoint(
        id="apple-stock",
        url="https://raw.githubusercontent.com/plotly/datasets/master/finance-charts-apple.csv",
        type="csv",
    ),
    "users-csv": DataEndpoint(
        id="users-csv",
        url="https://raw.githubusercontent.com/Mavhawk64/sample-data/main/users.csv",
        type="csv",
    ),
    "users-json": DataEndpoint(
        id="users-json",
        url="https://raw.githubusercontent.com/Mavhawk64/sample-data/main/users.json",
        type="json",
        json_record_path="users",
    ),
    # "daily-traffic": DataEndpoint(
    #     id="daily-traffic",
    #     url="https://example.com/traffic.csv",
    #     type="csv",
    # ),
}

METRIC_ENDPOINTS: dict[str, MetricEndpoint] = {
    "model-count": MetricEndpoint(
        id="model-count",
        url="https://dynamic-model-selection.onrender.com/health",
        headers={"accept": "application/json"},
    ),
    "nyc-temp": MetricEndpoint(
        id="nyc-temp",
        url="https://api.open-meteo.com/v1/forecast?latitude=40.71&longitude=-74.01&current=temperature_2m&timezone=America%2FNew_York",
    ),
    # "active-users": MetricEndpoint(
    #     id="active-users",
    #     url="https://api.example.com/stats",
    #     headers={"Authorization": "Bearer ${MY_API_KEY}"},
    # ),
}
