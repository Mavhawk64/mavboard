import { useState, useEffect, useCallback } from 'react'
import { RefreshCw } from 'lucide-react'
import {
  HEALTH_ENDPOINTS,
  METRIC_ENDPOINTS,
  CHART_ENDPOINTS,
  TABLE_ENDPOINTS,
  REFRESH_INTERVAL_MS,
} from './config'
import { fetchHealth, fetchData, fetchMetric } from './api'
import type { HealthResult, DataResult, MetricResult } from './types'
import HealthWidget from './components/HealthWidget'
import MetricWidget from './components/MetricWidget'
import ChartWidget from './components/ChartWidget'
import TableWidget from './components/TableWidget'

export default function App() {
  const [healthResults, setHealthResults] = useState<Record<string, HealthResult>>({})
  const [metricResults, setMetricResults] = useState<Record<string, MetricResult>>({})
  const [chartResults, setChartResults] = useState<Record<string, DataResult>>({})
  const [tableResults, setTableResults] = useState<Record<string, DataResult>>({})
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)
  const [refreshing, setRefreshing] = useState(false)

  const refresh = useCallback(async () => {
    setRefreshing(true)

    const [healthEntries, metricEntries, chartEntries, tableEntries] = await Promise.all([
      Promise.all(
        HEALTH_ENDPOINTS.map(ep =>
          fetchHealth(ep.id)
            .then(r => [ep.id, r] as const)
            .catch(() => [ep.id, { id: ep.id, status: 'down' as const, error: 'Request failed' }] as const),
        ),
      ),
      Promise.all(
        METRIC_ENDPOINTS.map(ep =>
          fetchMetric(ep.id)
            .then(r => [ep.id, r] as const)
            .catch(() => [ep.id, { id: ep.id, data: null }] as const),
        ),
      ),
      Promise.all(
        CHART_ENDPOINTS.map(ep =>
          fetchData(ep.id)
            .then(r => [ep.id, r] as [string, DataResult])
            .catch(() => null),
        ),
      ),
      Promise.all(
        TABLE_ENDPOINTS.map(ep =>
          fetchData(ep.id)
            .then(r => [ep.id, r] as [string, DataResult])
            .catch(() => null),
        ),
      ),
    ])

    setHealthResults(Object.fromEntries(healthEntries))
    setMetricResults(Object.fromEntries(metricEntries))

    const chartMap: Record<string, DataResult> = {}
    for (const entry of chartEntries) {
      if (entry) chartMap[entry[0]] = entry[1]
    }
    setChartResults(chartMap)

    const tableMap: Record<string, DataResult> = {}
    for (const entry of tableEntries) {
      if (entry) tableMap[entry[0]] = entry[1]
    }
    setTableResults(tableMap)

    setLastUpdated(new Date())
    setRefreshing(false)
  }, [])

  useEffect(() => {
    refresh()
    const id = setInterval(refresh, REFRESH_INTERVAL_MS)
    return () => clearInterval(id)
  }, [refresh])

  const hasContent =
    HEALTH_ENDPOINTS.length > 0 ||
    METRIC_ENDPOINTS.length > 0 ||
    CHART_ENDPOINTS.length > 0 ||
    TABLE_ENDPOINTS.length > 0

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <header className="border-b border-gray-800 px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Mavboard</h1>
          <p className="text-sm text-gray-500 mt-0.5">System Dashboard</p>
        </div>
        <div className="flex items-center gap-3">
          {lastUpdated && (
            <span className="text-xs text-gray-600">
              Updated {lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })}
            </span>
          )}
          <button
            onClick={refresh}
            disabled={refreshing}
            className="p-1.5 rounded-lg text-gray-500 hover:text-gray-300 hover:bg-gray-800 transition-colors disabled:opacity-40"
          >
            <RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} />
          </button>
        </div>
      </header>

      <main className="p-6 space-y-8">
        {!hasContent && (
          <div className="flex flex-col items-center justify-center h-64 text-center">
            <p className="text-gray-500 text-lg">No widgets configured yet.</p>
            <p className="text-gray-600 text-sm mt-2">
              Edit{' '}
              <code className="text-gray-400 font-mono bg-gray-900 px-1.5 py-0.5 rounded">
                src/config.ts
              </code>{' '}
              and{' '}
              <code className="text-gray-400 font-mono bg-gray-900 px-1.5 py-0.5 rounded">
                backend/config.py
              </code>{' '}
              to add endpoints.
            </p>
          </div>
        )}

        {HEALTH_ENDPOINTS.length > 0 && (
          <section>
            <h2 className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-4">
              Service Status
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {HEALTH_ENDPOINTS.map(ep => (
                <HealthWidget key={ep.id} config={ep} result={healthResults[ep.id]} />
              ))}
            </div>
          </section>
        )}

        {METRIC_ENDPOINTS.length > 0 && (
          <section>
            <h2 className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-4">
              Metrics
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {METRIC_ENDPOINTS.map(ep => (
                <MetricWidget key={ep.id} config={ep} result={metricResults[ep.id]} />
              ))}
            </div>
          </section>
        )}

        {CHART_ENDPOINTS.length > 0 && (
          <section>
            <h2 className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-4">
              Charts
            </h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {CHART_ENDPOINTS.map(ep => (
                <ChartWidget key={ep.id} config={ep} result={chartResults[ep.id]} />
              ))}
            </div>
          </section>
        )}

        {TABLE_ENDPOINTS.length > 0 && (
          <section>
            <h2 className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-4">
              Tables
            </h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {TABLE_ENDPOINTS.map(ep => (
                <TableWidget key={ep.id} config={ep} result={tableResults[ep.id]} />
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  )
}
