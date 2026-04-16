import { useMemo } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell
} from 'recharts'

const ZONE_COLORS = { 'Zone A': '#3b82f6', 'Zone B': '#06b6d4', 'Zone C': '#8b5cf6' }

export default function Analytics({ analytics, zoneData }) {
  const totalLeaks = useMemo(() =>
    Object.values(analytics).reduce((s, z) => s + (z.anomaly_count || 0), 0)
  , [analytics])

  const totalReadings = useMemo(() =>
    Object.values(analytics).reduce((s, z) => s + (z.total_readings || 0), 0)
  , [analytics])

  const totalUsage = useMemo(() =>
    Object.values(analytics).reduce((s, z) => s + (z.estimated_usage_liters || 0), 0).toFixed(1)
  , [analytics])

  const avgFlow = useMemo(() => {
    const zones = Object.values(analytics)
    if (!zones.length) return 0
    return (zones.reduce((s, z) => s + (z.avg_flow || 0), 0) / zones.length).toFixed(1)
  }, [analytics])

  const leakRate = totalReadings > 0
    ? ((totalLeaks / totalReadings) * 100).toFixed(1)
    : '0.0'

  const barData = useMemo(() =>
    Object.entries(analytics).map(([zone, z]) => ({
      zone,
      flow:     z.avg_flow || 0,
      pressure: z.avg_pressure || 0,
      leaks:    z.anomaly_count || 0,
      usage:    z.estimated_usage_liters || 0,
    }))
  , [analytics])

  // Leak severity: which zone has highest anomaly count
  const worstZone = useMemo(() => {
    let worst = null, max = 0
    Object.entries(analytics).forEach(([zone, z]) => {
      if ((z.anomaly_count || 0) > max) { max = z.anomaly_count; worst = zone }
    })
    return worst || '—'
  }, [analytics])

  return (
    <div>
      <div className="section-header">
        <div className="section-title">
          <div className="section-title-icon" style={{ background: 'var(--purple)', boxShadow: '0 0 8px var(--purple)' }} />
          Analytics & Usage Summary
        </div>
      </div>

      {/* Stat Cards Row */}
      <div className="analytics-grid">
        <div className="stat-card">
          <div className="stat-icon blue">💧</div>
          <div>
            <div className="stat-label">Total Water Used</div>
            <div className="stat-value">{totalUsage}</div>
            <div className="stat-sub">Litres (session)</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon cyan">📊</div>
          <div>
            <div className="stat-label">Avg Flow Rate</div>
            <div className="stat-value">{avgFlow}</div>
            <div className="stat-sub">L/min across all zones</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon red">🚨</div>
          <div>
            <div className="stat-label">Leaks Detected</div>
            <div className="stat-value" style={{ color: totalLeaks > 0 ? 'var(--red-bright)' : 'var(--green)' }}>
              {totalLeaks}
            </div>
            <div className="stat-sub">Total anomaly events</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon orange">⚡</div>
          <div>
            <div className="stat-label">Leak Rate</div>
            <div className="stat-value" style={{ color: parseFloat(leakRate) > 20 ? 'var(--red-bright)' : 'var(--green)' }}>
              {leakRate}%
            </div>
            <div className="stat-sub">Of all readings</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green">🌍</div>
          <div>
            <div className="stat-label">CO₂ Prevented</div>
            <div className="stat-value">{(parseFloat(totalUsage) * 0.0015).toFixed(2)}</div>
            <div className="stat-sub">kg CO₂ (Energy equivalent)</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon purple">🏅</div>
          <div>
            <div className="stat-label">Status Badge</div>
            <div className="stat-value" style={{ fontSize: '1.1rem', color: totalLeaks === 0 ? 'var(--green)' : 'var(--orange)' }}>
              {totalLeaks === 0 ? 'Eco-Savior 🌱' : 'Leak Hunter 🔍'}
            </div>
            <div className="stat-sub">Gamification status</div>
          </div>
        </div>
      </div>

      {/* Usage Bar Chart */}
      {barData.length > 0 && (
        <div style={{ marginTop: '0.5rem' }}>
          <div className="section-title" style={{ marginBottom: '0.75rem', fontSize: '0.75rem' }}>
            <div className="section-title-icon" />
            Per-Zone Water Usage (Litres)
          </div>
          <div style={{ height: 200, minWidth: 0, minHeight: 0 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} margin={{ top: 4, right: 16, bottom: 4, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(30,47,80,0.6)" vertical={false} />
                <XAxis
                  dataKey="zone"
                  tick={{ fontSize: 11, fill: '#7a9cc8' }}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  tick={{ fontSize: 10, fill: '#3d5a8a', fontFamily: 'JetBrains Mono' }}
                  tickLine={false}
                  axisLine={false}
                  width={40}
                />
                <Tooltip
                  contentStyle={{
                    background: 'var(--bg-card)',
                    border: '1px solid var(--border)',
                    borderRadius: 8,
                    fontSize: 12,
                    fontFamily: 'JetBrains Mono',
                  }}
                  labelStyle={{ color: 'var(--text-secondary)' }}
                  itemStyle={{ color: 'var(--text-primary)' }}
                />
                <Bar dataKey="usage" radius={[6, 6, 0, 0]} name="Water Used (L)">
                  {barData.map(entry => (
                    <Cell key={entry.zone} fill={ZONE_COLORS[entry.zone] || '#3b82f6'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  )
}
