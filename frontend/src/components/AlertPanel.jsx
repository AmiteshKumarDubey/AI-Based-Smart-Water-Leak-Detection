export default function AlertPanel({ alerts }) {
  const fmtTime = (iso) => {
    try { return new Date(iso).toLocaleTimeString() } catch { return iso }
  }

  return (
    <div style={{ height: '100%' }}>
      <div className="section-header">
        <div className="section-title">
          <div className="section-title-icon" style={{ background: 'var(--red)', boxShadow: '0 0 8px var(--red)' }} />
          Leak Alerts
        </div>
        <span className="badge badge-red">{alerts.length}</span>
      </div>

      <div className="alert-log">
        {alerts.length === 0 ? (
          <div className="no-alerts">
            <div className="no-alerts-icon">✅</div>
            <div>No anomalies detected</div>
            <div style={{ marginTop: '0.25rem', color: 'var(--green)', fontSize: '0.72rem' }}>System operating normally</div>
          </div>
        ) : (
          alerts.map((a, i) => (
            <div key={a.id || i} className="alert-item animate-fade-in">
              <div className="alert-item-header">
                <span className="alert-item-zone">⚠ {a.zone}</span>
                <span className="alert-item-time">{fmtTime(a.timestamp)}</span>
              </div>
              <div className="alert-item-msg">
                Flow: <strong style={{ color: 'var(--red-bright)' }}>{(a.flow || 0).toFixed(1)} L/min</strong>
                &nbsp;· Pressure: <strong style={{ color: 'var(--orange)' }}>{(a.pressure || 0).toFixed(1)} PSI</strong>
              </div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                Confidence: {Math.round((a.confidence || 0) * 100)}% · {a.anomaly_type || 'ml_detected'}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
