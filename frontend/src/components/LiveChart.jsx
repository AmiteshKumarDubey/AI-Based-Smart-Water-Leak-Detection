import { useState, useMemo } from 'react'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine, Legend, Brush
} from 'recharts'

const ZONES  = ['All', 'Zone A', 'Zone B', 'Zone C']
const COLORS = { flow: '#60a5fa', pressure: '#06b6d4', anomaly: '#ef4444' }

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className="custom-tooltip">
      <div className="custom-tooltip-label">{label}</div>
      {payload.map(p => (
        <div key={p.dataKey} className="custom-tooltip-row">
          <span className="custom-tooltip-key" style={{ color: p.color }}>{p.name}</span>
          <span className="custom-tooltip-val" style={{ color: p.color }}>
            {Number(p.value).toFixed(1)} {p.dataKey === 'flow' ? 'L/min' : 'PSI'}
          </span>
        </div>
      ))}
    </div>
  )
}

export default function LiveChart({ history }) {
  const [activeZone, setActiveZone] = useState('All')

  const chartData = useMemo(() => {
    const filtered = activeZone === 'All'
      ? history
      : history.filter(r => r.zone === activeZone)

    return filtered.slice(-60).map(r => ({
      time:     new Date(r.timestamp).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      flow:     parseFloat((r.flow || 0).toFixed(2)),
      pressure: parseFloat((r.pressure || 0).toFixed(2)),
      anomaly:  r.is_anomaly,
      zone:     r.zone,
    }))
  }, [history, activeZone])

  const anomalyTimes = chartData.filter(d => d.anomaly).map(d => d.time)

  return (
    <div>
      <div className="section-header">
        <div className="section-title">
          <div className="section-title-icon" />
          Real-Time Sensor Data
        </div>
        <div className="zone-selector">
          {ZONES.map(z => (
            <button
              key={z}
              className={`zone-btn ${activeZone === z ? 'active' : ''}`}
              onClick={() => setActiveZone(z)}
            >
              {z}
            </button>
          ))}
        </div>
      </div>

      <div className="chart-legend">
        <div className="legend-item">
          <div className="legend-dot" style={{ background: COLORS.flow }} />
          Flow Rate (L/min)
        </div>
        <div className="legend-item">
          <div className="legend-dot" style={{ background: COLORS.pressure }} />
          Pressure (PSI)
        </div>
        <div className="legend-item">
          <div className="legend-dot" style={{ background: COLORS.anomaly }} />
          Anomaly Marker
        </div>
      </div>

      <div className="chart-container">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 4, right: 12, bottom: 4, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(30,47,80,0.6)" vertical={false} />
            <XAxis
              dataKey="time"
              tick={{ fontSize: 10, fill: '#3d5a8a', fontFamily: 'JetBrains Mono' }}
              tickLine={false}
              axisLine={false}
              interval={Math.max(0, Math.floor(chartData.length / 8) - 1)}
            />
            <YAxis
              yAxisId="flow"
              orientation="left"
              tick={{ fontSize: 10, fill: '#60a5fa', fontFamily: 'JetBrains Mono' }}
              tickLine={false}
              axisLine={false}
              domain={[0, 80]}
              width={38}
            />
            <YAxis
              yAxisId="pressure"
              orientation="right"
              tick={{ fontSize: 10, fill: '#06b6d4', fontFamily: 'JetBrains Mono' }}
              tickLine={false}
              axisLine={false}
              domain={[0, 80]}
              width={38}
            />
            <Tooltip content={<CustomTooltip />} />

            {/* Anomaly reference lines */}
            {anomalyTimes.map((t, i) => (
              <ReferenceLine
                key={i}
                yAxisId="flow"
                x={t}
                stroke="rgba(239,68,68,0.35)"
                strokeWidth={1}
                strokeDasharray="3 3"
              />
            ))}

            <Line
              yAxisId="flow"
              type="monotone"
              dataKey="flow"
              stroke={COLORS.flow}
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4, fill: COLORS.flow }}
              name="Flow"
              isAnimationActive={false}
            />
            <Line
              yAxisId="pressure"
              type="monotone"
              dataKey="pressure"
              stroke={COLORS.pressure}
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4, fill: COLORS.pressure }}
              name="Pressure"
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
