import type { HealthResult, DataResult, MetricResult } from './types'

const BASE = `${import.meta.env.VITE_BACKEND_URL ?? ''}/api`

export async function fetchHealth(id: string): Promise<HealthResult> {
  const res = await fetch(`${BASE}/health/${id}`)
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.json() as Promise<HealthResult>
}

export async function fetchData(id: string): Promise<DataResult> {
  const res = await fetch(`${BASE}/data/${id}`)
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.json() as Promise<DataResult>
}

export async function fetchMetric(id: string): Promise<MetricResult> {
  const res = await fetch(`${BASE}/metric/${id}`)
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.json() as Promise<MetricResult>
}
