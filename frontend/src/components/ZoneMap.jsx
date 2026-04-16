// SVG-based schematic pipe map showing Zones A, B, C with leak markers
export default function ZoneMap({ zoneData }) {
  const zoneStatus = {}
  zoneData.forEach(z => { zoneStatus[z.zone] = z.status })

  const isLeak = (zone) => zoneStatus[zone] === 'leak'

  const pipeColor = (zone) => isLeak(zone) ? '#ef4444' : '#3b82f6'
  const nodeColor = (zone) => isLeak(zone) ? '#ef4444' : '#10b981'
  const glowColor = (zone) => isLeak(zone) ? 'rgba(239,68,68,0.5)' : 'rgba(16,185,129,0.4)'

  return (
    <div>
      <div className="section-header">
        <div className="section-title">
          <div className="section-title-icon" style={{ background: 'var(--purple)', boxShadow: '0 0 8px var(--purple)' }} />
          Digital Twin Pipeline Network
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
          <span>🟢 Normal Flow</span>
          <span>🔴 Leak/Risk</span>
        </div>
      </div>

      <svg className="zone-map-svg" viewBox="0 0 500 240" xmlns="http://www.w3.org/2000/svg">
        {/* Background Grid */}
        <defs>
          <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(30,47,80,0.5)" strokeWidth="0.5"/>
          </pattern>
          <filter id="glow-a"><feGaussianBlur stdDeviation="3" result="coloredBlur"/>
            <feMerge><feMergeNode in="coloredBlur"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
        </defs>

        <rect width="500" height="240" fill="url(#grid)" rx="8"/>

        {/* Main supply line base */}
        <polyline points="30 120 470 120" stroke="rgba(59,130,246,0.2)" strokeWidth="12" strokeLinecap="round" fill="none" />
        <polyline points="30 120 470 120" stroke="rgba(59,130,246,0.6)" strokeWidth="6" strokeLinecap="round" fill="none" className="flowing-pipe" />

        {/* Zone A branch */}
        <polyline points="120 120 120 50 170 50" stroke={isLeak('Zone A') ? 'rgba(239,68,68,0.2)' : 'rgba(59,130,246,0.2)'} strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" fill="none" style={{ filter: isLeak('Zone A') ? `drop-shadow(0 0 6px ${pipeColor('Zone A')})` : 'none' }} />
        <polyline points="120 120 120 50 170 50" stroke={pipeColor('Zone A')} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none" className={`flowing-pipe ${isLeak('Zone A') ? 'fast' : ''}`} />

        {/* Zone B branch */}
        <polyline points="250 120 250 170 300 170" stroke={isLeak('Zone B') ? 'rgba(239,68,68,0.2)' : 'rgba(59,130,246,0.2)'} strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" fill="none" style={{ filter: isLeak('Zone B') ? `drop-shadow(0 0 6px ${pipeColor('Zone B')})` : 'none' }} />
        <polyline points="250 120 250 170 300 170" stroke={pipeColor('Zone B')} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none" className={`flowing-pipe ${isLeak('Zone B') ? 'fast' : ''}`} />

        {/* Zone C branch */}
        <polyline points="380 120 380 50 425 50" stroke={isLeak('Zone C') ? 'rgba(239,68,68,0.2)' : 'rgba(59,130,246,0.2)'} strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" fill="none" style={{ filter: isLeak('Zone C') ? `drop-shadow(0 0 6px ${pipeColor('Zone C')})` : 'none' }} />
        <polyline points="380 120 380 50 425 50" stroke={pipeColor('Zone C')} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none" className={`flowing-pipe ${isLeak('Zone C') ? 'fast' : ''}`} />

        {/* Water source icon */}
        <circle cx="30" cy="120" r="14" fill="rgba(6,182,212,0.15)" stroke="#06b6d4" strokeWidth="2"/>
        <text x="30" y="125" textAnchor="middle" fontSize="13">🏭</text>

        {/* Zone A Node */}
        <circle cx="120" cy="50" r="18" fill={`${glowColor('Zone A')}`} stroke={nodeColor('Zone A')} strokeWidth="2.5"/>
        <text x="120" y="45" textAnchor="middle" fontSize="9" fill="white" fontWeight="700">ZONE</text>
        <text x="120" y="57" textAnchor="middle" fontSize="9" fill="white" fontWeight="700">A</text>
        {isLeak('Zone A') && (
          <>
            <circle cx="120" cy="50" r="24" fill="none" stroke="#ef4444" strokeWidth="2" opacity="0.5">
              <animate attributeName="r" values="18;28;18" dur="1.5s" repeatCount="indefinite"/>
              <animate attributeName="opacity" values="0.6;0;0.6" dur="1.5s" repeatCount="indefinite"/>
            </circle>
            <text x="120" y="28" textAnchor="middle" fontSize="14">💧</text>
          </>
        )}

        {/* Zone B Node */}
        <circle cx="250" cy="170" r="18" fill={`${glowColor('Zone B')}`} stroke={nodeColor('Zone B')} strokeWidth="2.5"/>
        <text x="250" y="165" textAnchor="middle" fontSize="9" fill="white" fontWeight="700">ZONE</text>
        <text x="250" y="177" textAnchor="middle" fontSize="9" fill="white" fontWeight="700">B</text>
        {isLeak('Zone B') && (
          <>
            <circle cx="250" cy="170" r="24" fill="none" stroke="#ef4444" strokeWidth="2" opacity="0.5">
              <animate attributeName="r" values="18;28;18" dur="1.5s" repeatCount="indefinite"/>
              <animate attributeName="opacity" values="0.6;0;0.6" dur="1.5s" repeatCount="indefinite"/>
            </circle>
            <text x="250" y="195" textAnchor="middle" fontSize="14">💧</text>
          </>
        )}

        {/* Zone C Node */}
        <circle cx="380" cy="50" r="18" fill={`${glowColor('Zone C')}`} stroke={nodeColor('Zone C')} strokeWidth="2.5"/>
        <text x="380" y="45" textAnchor="middle" fontSize="9" fill="white" fontWeight="700">ZONE</text>
        <text x="380" y="57" textAnchor="middle" fontSize="9" fill="white" fontWeight="700">C</text>
        {isLeak('Zone C') && (
          <>
            <circle cx="380" cy="50" r="24" fill="none" stroke="#ef4444" strokeWidth="2" opacity="0.5">
              <animate attributeName="r" values="18;28;18" dur="1.5s" repeatCount="indefinite"/>
              <animate attributeName="opacity" values="0.6;0;0.6" dur="1.5s" repeatCount="indefinite"/>
            </circle>
            <text x="380" y="28" textAnchor="middle" fontSize="14">💧</text>
          </>
        )}

        {/* Junction dots on main line */}
        {[120, 250, 380].map(x => (
          <circle key={x} cx={x} cy={120} r="5" fill="#1e2f50" stroke="#2a4070" strokeWidth="2"/>
        ))}

        {/* Pressure meters */}
        {zoneData.map(z => {
          const xMap = { 'Zone A': 120, 'Zone B': 250, 'Zone C': 380 }
          const x = xMap[z.zone] || 0
          return (
            <g key={z.zone}>
              <rect x={x - 30} y={128} width="60" height="18" rx="4"
                fill="rgba(13,21,38,0.9)" stroke="rgba(30,47,80,0.8)" strokeWidth="1"/>
              <text x={x} y={140} textAnchor="middle" fontSize="8"
                fill="#7a9cc8" fontFamily="JetBrains Mono">
                {z.flow?.toFixed(1)} L | {z.pressure?.toFixed(1)} PSI
              </text>
            </g>
          )
        })}

        {/* Legend */}
        <g>
          <rect x="10" y="210" width="480" height="22" rx="4" fill="rgba(13,21,38,0.7)"/>
          <circle cx="28" cy="221" r="5" fill="#10b981"/>
          <text x="38" y="225" fontSize="8" fill="#7a9cc8">Normal Flow</text>
          <circle cx="110" cy="221" r="5" fill="#ef4444"/>
          <text x="120" y="225" fontSize="8" fill="#7a9cc8">Leak / Anomaly</text>
          <text x="260" y="225" fontSize="8" fill="#7a9cc8" textAnchor="middle">🏭 = Water Treatment Plant</text>
          <text x="430" y="225" fontSize="8" fill="#3d5a8a" fontFamily="JetBrains Mono">AquaSense v1.0</text>
        </g>
      </svg>
    </div>
  )
}
