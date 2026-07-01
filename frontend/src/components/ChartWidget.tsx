import {
  ResponsiveContainer,
  LineChart,
  BarChart,
  AreaChart,
  Line,
  Bar,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts'
import type { ChartEndpointConfig } from '../config'
import type { DataResult } from '../types'

interface Props {
  config: ChartEndpointConfig
  result?: DataResult
}

const AXIS_STYLE = { fontSize: 11, fill: '#6b7280' }
const TOOLTIP_CONTENT_STYLE = {
  backgroundColor: '#111827',
  border: '1px solid #1f2937',
  borderRadius: 8,
  fontSize: 12,
}
const TOOLTIP_LABEL_STYLE = { color: '#f9fafb' }

export default function ChartWidget({ config, result }: Props) {
  const data = result?.data ?? []

  const commonProps = {
    data,
    margin: { top: 5, right: 10, left: -20, bottom: 5 },
  }

  const series = config.yKeys.map(({ key, color, label }) => {
    if (config.chartType === 'bar')
      return <Bar key={key} dataKey={key} fill={color} name={label ?? key} radius={[4, 4, 0, 0]} />
    if (config.chartType === 'area')
      return (
        <Area
          key={key}
          type="monotone"
          dataKey={key}
          stroke={color}
          fill={`${color}33`}
          name={label ?? key}
          strokeWidth={2}
          dot={false}
        />
      )
    return (
      <Line
        key={key}
        type="monotone"
        dataKey={key}
        stroke={color}
        name={label ?? key}
        strokeWidth={2}
        dot={false}
      />
    )
  })

  const sharedChildren = (
    <>
      <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
      <XAxis dataKey={config.xKey} tick={AXIS_STYLE} />
      <YAxis tick={AXIS_STYLE} />
      <Tooltip contentStyle={TOOLTIP_CONTENT_STYLE} labelStyle={TOOLTIP_LABEL_STYLE} />
      {series}
    </>
  )

  return (
    <div className="bg-gray-900 rounded-xl border border-gray-800 p-4">
      <p className="font-medium text-sm mb-4">{config.label}</p>
      {data.length === 0 ? (
        <div className="h-48 flex items-center justify-center">
          <span className="text-gray-600 text-sm animate-pulse">Loading…</span>
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={200}>
          {config.chartType === 'bar' ? (
            <BarChart {...commonProps}>{sharedChildren}</BarChart>
          ) : config.chartType === 'area' ? (
            <AreaChart {...commonProps}>{sharedChildren}</AreaChart>
          ) : (
            <LineChart {...commonProps}>{sharedChildren}</LineChart>
          )}
        </ResponsiveContainer>
      )}
    </div>
  )
}
