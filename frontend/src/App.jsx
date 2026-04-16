import { useState, useEffect, useCallback, useRef } from 'react'
import Dashboard from './components/Dashboard'
import AlertToast from './components/AlertToast'

const API = '/api'
const POLL_INTERVAL = 1500

export default function App() {
  const [zoneData, setZoneData]   = useState([])
  const [history, setHistory]     = useState([])
  const [alerts, setAlerts]       = useState([])
  const [toasts, setToasts]       = useState([])
  const [analytics, setAnalytics] = useState({})
  const [connected, setConnected] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [currentTime, setCurrentTime] = useState(new Date())
  const seenAlertIds = useRef(new Set())

  // Clock
  useEffect(() => {
    const t = setInterval(() => setCurrentTime(new Date()), 1000)
    return () => clearInterval(t)
  }, [])

  // Fetch latest zone data
  const fetchData = useCallback(async () => {
    try {
      const [zonesRes, histRes, alertsRes, analyticsRes] = await Promise.all([
        fetch(`${API}/zones`),
        fetch(`${API}/history?limit=80`),
        fetch(`${API}/alerts?limit=30`),
        fetch(`${API}/analytics`),
      ])

      if (!zonesRes.ok) throw new Error('API unreachable')

      const zones     = await zonesRes.json()
      const hist      = await histRes.json()
      const newAlerts = await alertsRes.json()
      const anal      = await analyticsRes.json()

      setZoneData(zones)
      setHistory(hist)
      setAnalytics(anal)
      setConnected(true)

      // Show toast for new alerts and play voice alert
      setAlerts(newAlerts)
      newAlerts.forEach(a => {
        if (!seenAlertIds.current.has(a.id)) {
          seenAlertIds.current.add(a.id)
          const toast = { ...a, toastId: a.id }
          setToasts(prev => [toast, ...prev].slice(0, 5))
          
          if (!isMuted && 'speechSynthesis' in window) {
            const msg = new SpeechSynthesisUtterance(`Warning. Leak detected in ${a.zone}.`)
            msg.rate = 0.9
            window.speechSynthesis.speak(msg)
          }

          // auto-dismiss after 6s
          setTimeout(() => {
            setToasts(prev => prev.filter(t => t.toastId !== toast.toastId))
          }, 6000)
        }
      })
    } catch {
      setConnected(false)
    }
  }, [])

  useEffect(() => {
    fetchData()
    const interval = setInterval(fetchData, POLL_INTERVAL)
    return () => clearInterval(interval)
  }, [fetchData])

  const dismissToast = (toastId) => {
    setToasts(prev => prev.filter(t => t.toastId !== toastId))
  }

  const fmtTime = (d) =>
    d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })

  return (
    <div className="app-layout">
      {/* ── Header ── */}
      <header className="app-header">
        <div className="header-brand">
          <div className="header-logo">💧</div>
          <div>
            <div className="header-title">AquaSense AI</div>
            <div className="header-sub">Smart Water Monitoring & Leak Detection</div>
          </div>
        </div>
        <div className="header-right">
          <button 
            onClick={() => setIsMuted(!isMuted)}
            className="zone-btn"
            style={{ padding: '0.2rem 0.6rem', border: 'none', background: isMuted ? 'rgba(239,68,68,0.2)' : 'rgba(16,185,129,0.2)', color: isMuted ? 'var(--red-bright)' : 'var(--green)' }}
          >
            {isMuted ? '🔇 Alerts Muted' : '🔊 Voice Alerts On'}
          </button>
          <div className="live-indicator">
            <div className="live-dot" style={{ background: connected ? 'var(--green)' : 'var(--red)' }} />
            {connected ? 'LIVE' : 'CONNECTING…'}
          </div>
          <div className="header-time">{fmtTime(currentTime)}</div>
        </div>
      </header>

      {/* ── Toast Alerts ── */}
      <AlertToast toasts={toasts} onDismiss={dismissToast} />

      {/* ── Main Dashboard ── */}
      <main className="main-content">
        <Dashboard
          zoneData={zoneData}
          history={history}
          alerts={alerts}
          analytics={analytics}
          connected={connected}
        />
      </main>
    </div>
  )
}
