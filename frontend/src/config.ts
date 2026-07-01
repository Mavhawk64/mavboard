// ============================================================
// MAVBOARD CONFIGURATION
// Edit this file (via PR) to add/remove dashboard widgets.
// IDs must match the corresponding entries in backend/config.py
// ============================================================

export interface HealthEndpointConfig {
  id: string
  label: string
  description?: string
}

export interface MetricEndpointConfig {
  id: string
  label: string
  jsonPath: string  // dot-notation path into the response JSON, e.g. "data.count"
  unit?: string
}

export interface ChartEndpointConfig {
  id: string
  label: string
  xKey: string
  yKeys: { key: string; color: string; label?: string }[]
  chartType: 'line' | 'bar' | 'area'
}

export interface TableEndpointConfig {
  id: string
  label: string
  description?: string
}

// --- Health Check Widgets ---
export const HEALTH_ENDPOINTS: HealthEndpointConfig[] = [
  { id: 'dynamic-model-selection', label: 'Dynamic Model Selection', description: 'AI model routing service' },
  // { id: 'prod-api', label: 'Production API', description: 'Main REST API' },
  // { id: 'staging-api', label: 'Staging API' },
]

// --- Big Number / Metric Widgets ---
export const METRIC_ENDPOINTS: MetricEndpointConfig[] = [
  { id: 'model-count', label: 'Models Loaded', jsonPath: 'models_loaded', unit: 'models' },
  { id: 'nyc-temp', label: 'NYC Temperature', jsonPath: 'current.temperature_2m', unit: '°C' },
  // { id: 'active-users', label: 'Active Users', jsonPath: 'count', unit: 'users' },
]

// --- Chart Widgets ---
export const CHART_ENDPOINTS: ChartEndpointConfig[] = [
  {
    id: 'apple-stock',
    label: 'AAPL Stock Price',
    xKey: 'Date',
    yKeys: [{ key: 'AAPL.Close', color: '#6366f1', label: 'Close' }],
    chartType: 'line',
  },
  // {
  //   id: 'daily-traffic',
  //   label: 'Daily Traffic',
  //   xKey: 'date',
  //   yKeys: [{ key: 'visits', color: '#6366f1', label: 'Visits' }],
  //   chartType: 'area',
  // },
]

// --- Table Widgets ---
export const TABLE_ENDPOINTS: TableEndpointConfig[] = [
  { id: 'users-csv', label: 'Users (CSV)', description: 'Sample dataset via CSV' },
  { id: 'users-json', label: 'Users (JSON)', description: 'Sample dataset via JSON' },
  // { id: 'my-records', label: 'My Records' },
]

// How often to auto-refresh (milliseconds)
export const REFRESH_INTERVAL_MS = 30_000
