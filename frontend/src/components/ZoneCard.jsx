export default function ZoneCard({ data }) {
  const isLeak = data.status === 'leak'
  const conf   = Math.round((data.confidence || 0) * 100)

  return (
    <div className={`zone-card animate-fade-in ${isLeak ? 'leak' : ''}`}>
      <div className="zone-card-header">
        <span className="zone-name">{data.zone}</span>
        <span className={`badge ${isLeak ? 'badge-red pulse-red' : 'badge-green'}`}>
          {isLeak ? '🔴 Leak Detected' : '🟢 Normal'}
        </span>
      </div>

      <div className="zone-metrics">
        <div className="metric-block">
          <div className="metric-label">Flow Rate</div>
          <div className="metric-value metric-flow">
            {(data.flow || 0).toFixed(1)}
            <span className="metric-unit">L/min</span>
          </div>
        </div>
        <div className="metric-block">
          <div className="metric-label">Pressure</div>
          <div className="metric-value metric-pressure">
            {(data.pressure || 0).toFixed(1)}
            <span className="metric-unit">PSI</span>
          </div>
        </div>
      </div>

      <div className="confidence-bar-wrap">
        <div className="confidence-label">
          ML Confidence: <strong style={{ color: isLeak ? 'var(--red-bright)' : 'var(--green)' }}>{conf}%</strong>
        </div>
        <div className="confidence-bar-bg">
          <div
            className={`confidence-bar-fill ${isLeak ? 'leak' : 'normal'}`}
            style={{ width: `${conf}%` }}
          />
        </div>
      </div>

      {data.last_updated && (
        <div style={{ marginTop: '0.6rem', fontSize: '0.68rem', color: 'var(--text-muted)' }}>
          Updated {new Date(data.last_updated).toLocaleTimeString()}
        </div>
      )}
    </div>
  )
}
