import type { TableEndpointConfig } from '../config'
import type { DataResult } from '../types'

interface Props {
  config: TableEndpointConfig
  result?: DataResult
}

function formatCell(value: unknown): string {
  if (value === null || value === undefined) return '—'
  if (Array.isArray(value)) return value.join(', ')
  if (typeof value === 'boolean') return value ? 'Yes' : 'No'
  return String(value)
}

export default function TableWidget({ config, result }: Props) {
  const columns = result?.columns ?? (result?.data[0] ? Object.keys(result.data[0]) : [])
  const rows = result?.data ?? []

  return (
    <div className="bg-gray-900 rounded-xl border border-gray-800 p-4">
      <div className="flex items-baseline justify-between mb-4">
        <p className="font-medium text-sm">{config.label}</p>
        {config.description && (
          <span className="text-xs text-gray-600">{config.description}</span>
        )}
      </div>
      {rows.length === 0 ? (
        <div className="h-24 flex items-center justify-center">
          <span className="text-gray-600 text-sm animate-pulse">Loading…</span>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-800">
                {columns.map(col => (
                  <th
                    key={col}
                    className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider pb-2 pr-6 last:pr-0 whitespace-nowrap"
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, i) => (
                <tr
                  key={i}
                  className="border-b border-gray-800/50 last:border-0 hover:bg-gray-800/30 transition-colors"
                >
                  {columns.map(col => (
                    <td
                      key={col}
                      className="py-2.5 pr-6 last:pr-0 text-gray-300 max-w-xs truncate"
                    >
                      {formatCell(row[col])}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <p className="text-xs text-gray-700 mt-3">{rows.length} row{rows.length !== 1 ? 's' : ''}</p>
        </div>
      )}
    </div>
  )
}
