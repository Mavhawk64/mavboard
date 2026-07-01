import type { HealthEndpointConfig } from '../config'
import type { HealthResult } from '../types'

interface Props {
  config: HealthEndpointConfig
  result?: HealthResult
}

export default function HealthWidget({ config, result }: Props) {
  const isUp = result?.status === 'up'
  const isLoading = result === undefined

  return (
    <div className="bg-gray-900 rounded-xl border border-gray-800 p-4 flex flex-col gap-3">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="font-medium text-sm truncate">{config.label}</p>
          {config.description && (
            <p className="text-xs text-gray-500 mt-0.5 truncate">{config.description}</p>
          )}
        </div>
        {isLoading ? (
          <span className="text-xs text-gray-600 shrink-0 animate-pulse">checking…</span>
        ) : (
          <div
            className={`flex items-center gap-1.5 text-xs font-semibold px-2 py-1 rounded-full shrink-0 ${
              isUp
                ? 'bg-green-500/10 text-green-400'
                : 'bg-red-500/10 text-red-400'
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                isUp ? 'bg-green-400 animate-pulse' : 'bg-red-400'
              }`}
            />
            {isUp ? 'UP' : 'DOWN'}
          </div>
        )}
      </div>
      {result?.status_code != null && (
        <p className="text-xs text-gray-600">HTTP {result.status_code}</p>
      )}
      {result?.error && (
        <p className="text-xs text-red-500/80 truncate">{result.error}</p>
      )}
    </div>
  )
}
