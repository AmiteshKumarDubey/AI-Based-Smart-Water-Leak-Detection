import ZoneCard from './ZoneCard'
import LiveChart from './LiveChart'
import AlertPanel from './AlertPanel'
import LogTable from './LogTable'
import ZoneMap from './ZoneMap'
import Analytics from './Analytics'

export default function Dashboard({ zoneData, history, alerts, analytics, connected }) {
  return (
    <div className="dashboard-grid">
      {/* ── Zone Status Cards ── */}
      <div className="zone-cards-row">
        {zoneData.length > 0
          ? zoneData.map(z => <ZoneCard key={z.zone} data={z} />)
          : ['Zone A', 'Zone B', 'Zone C'].map(z => (
              <div key={z} className="zone-card">
                <div className="skeleton" style={{ height: 120 }} />
              </div>
            ))
        }
      </div>

      {/* ── Live Chart ── */}
      <div className="card chart-area">
        <LiveChart history={history} zoneData={zoneData} />
      </div>

      {/* ── Alert Panel ── */}
      <div className="card alert-panel">
        <AlertPanel alerts={alerts} />
      </div>

      {/* ── Log Table ── */}
      <div className="card log-area">
        <LogTable history={history} />
      </div>

      {/* ── Zone Map ── */}
      <div className="card zone-map-area">
        <ZoneMap zoneData={zoneData} />
      </div>

      {/* ── Analytics ── */}
      <div className="card analytics-area">
        <Analytics analytics={analytics} zoneData={zoneData} />
      </div>
    </div>
  )
}
