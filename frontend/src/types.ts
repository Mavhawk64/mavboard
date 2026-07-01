export interface HealthResult {
  id: string
  status: 'up' | 'down'
  status_code?: number
  error?: string
}

export interface DataResult {
  id: string
  type: 'csv' | 'json'
  data: Record<string, unknown>[]
  columns?: string[]
}

export interface MetricResult {
  id: string
  data: unknown
}
