import { getByPath } from '../utils'
import type { MetricEndpointConfig } from '../config'
import type { MetricResult } from '../types'

interface Props {
  config: MetricEndpointConfig
  result?: MetricResult
}

export default function MetricWidget({ config, result }: Props) {
  const value = result?.data != null ? getByPath(result.data, config.jsonPath) : undefined

  return (
    <div className="bg-gray-900 rounded-xl border border-gray-800 p-4 flex flex-col gap-1">
      <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">
        {config.label}
      </p>
      <div className="flex items-baseline gap-2 mt-1">
        {value == null ? (
          <span className="text-3xl font-bold text-gray-700 animate-pulse">—</span>
        ) : (
          <>
            <span className="text-3xl font-bold">{String(value)}</span>
            {config.unit && (
              <span className="text-sm text-gray-500">{config.unit}</span>
            )}
          </>
        )}
      </div>
    </div>
  )
}
