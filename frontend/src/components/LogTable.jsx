import { useMemo } from 'react'

export default function LogTable({ history }) {
  const rows = useMemo(() =>
    [...history].reverse().slice(0, 50)
  , [history])

  const fmtTime = (iso) => {
    try { return new Date(iso).toLocaleTimeString() } catch { return iso }
  }

  return (
    <div>
      <div className="section-header">
        <div className="section-title">
          <div className="section-title-icon" />
          Recent Sensor Logs
        </div>
        <span className="badge badge-blue">{history.length} records</span>
      </div>

      <div className="log-table-wrap">
        <table className="log-table">
          <thead>
            <tr>
              <th>Time</th>
              <th>Zone</th>
              <th>Flow (L/min)</th>
              <th>Pressure (PSI)</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr><td colSpan={5} style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--text-muted)' }}>
                Loading data…
              </td></tr>
            )}
            {rows.map((r, i) => (
              <tr key={r.id || i} className={r.is_anomaly ? 'anomaly-row' : ''}>
                <td>{fmtTime(r.timestamp)}</td>
                <td>{r.zone}</td>
                <td className="flow-val">{(r.flow || 0).toFixed(2)}</td>
                <td className="pressure-val">{(r.pressure || 0).toFixed(2)}</td>
                <td>
                  {r.is_anomaly
                    ? <span className="badge badge-red" style={{ fontSize: '0.65rem' }}>⚠ Anomaly</span>
                    : <span className="badge badge-green" style={{ fontSize: '0.65rem' }}>✓ Normal</span>
                  }
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
