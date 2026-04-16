// EnhancedDashboard.jsx
import React, { useState, useEffect, useCallback } from 'react';
import {
  LineChart, Line, AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts';
import { format } from 'date-fns';
import DigitalTwin from './DigitalTwin';
import './EnhancedDashboard.css';

const EnhancedDashboard = () => {
  const [liveData, setLiveData] = useState([]);
  const [zones, setZones] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [selectedZone, setSelectedZone] = useState('All');
  const [forecast, setForecast] = useState(null);
  const [stats, setStats] = useState({
    totalWaterSaved: 0,
    co2Prevented: 0,
    detectionAccuracy: 98.5,
    activeLeaks: 0
  });

  // Fetch data from API
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [zonesRes, alertsRes, analyticsRes] = await Promise.all([
          fetch('/api/zones').then(r => r.json()),
          fetch('/api/alerts?limit=10').then(r => r.json()),
          fetch('/api/analytics').then(r => r.json())
        ]);
        
        setZones(zonesRes);
        setAlerts(alertsRes);
        setAnalytics(analyticsRes);
        
        // Calculate stats
        const activeLeaks = zonesRes.filter(z => z.status === 'leak').length;
        setStats(prev => ({
          ...prev,
          activeLeaks,
          totalWaterSaved: activeLeaks * 150 + 2500, // Simulated calculation
          co2Prevented: (activeLeaks * 150 + 2500) * 0.5 // 0.5 kg CO2 per liter saved
        }));
      } catch (error) {
        console.error('Failed to fetch data:', error);
      }
    };
    
    fetchData();
    const interval = setInterval(fetchData, 3000);
    return () => clearInterval(interval);
  }, []);

  // SSE connection for real-time updates
  useEffect(() => {
    const eventSource = new EventSource('/api/stream');
    
    eventSource.onmessage = (event) => {
      const data = JSON.parse(event.data);
      setLiveData(prev => {
        const newData = [...prev, ...data.readings];
        return newData.slice(-100); // Keep last 100 readings
      });
      
      // Check for alerts in the stream
      if (data.readings?.some(r => r.anomaly)) {
        // Play sound or show notification
        if (Notification.permission === 'granted') {
          new Notification('🚨 Leak Detected!', {
            body: 'Anomaly detected in water network. Check dashboard.',
            icon: '/water-icon.png'
          });
        }
      }
    };
    
    eventSource.onerror = () => {
      console.log('SSE connection lost, reconnecting...');
    };
    
    return () => eventSource.close();
  }, []);

  // Request notification permission
  useEffect(() => {
    if (Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  const getStatusColor = (status) => {
    return status === 'leak' ? '#ef4444' : '#10b981';
  };

  const getSeverityClass = (severity) => {
    if (severity >= 7) return 'severity-critical';
    if (severity >= 4) return 'severity-high';
    return 'severity-medium';
  };

  return (
    <div className="enhanced-dashboard">
      {/* Header with Stats */}
      <div className="dashboard-header">
        <div className="header-title">
          <h1>💧 AquaSense AI</h1>
          <span className="badge">Smart Water Management</span>
        </div>
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">💧</div>
            <div className="stat-content">
              <span className="stat-value">{stats.totalWaterSaved.toLocaleString()} L</span>
              <span className="stat-label">Water Saved</span>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">🌱</div>
            <div className="stat-content">
              <span className="stat-value">{stats.co2Prevented.toLocaleString()} kg</span>
              <span className="stat-label">CO₂ Prevented</span>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">🎯</div>
            <div className="stat-content">
              <span className="stat-value">{stats.detectionAccuracy}%</span>
              <span className="stat-label">Detection Accuracy</span>
            </div>
          </div>
          <div className={`stat-card ${stats.activeLeaks > 0 ? 'warning' : ''}`}>
            <div className="stat-icon">⚠️</div>
            <div className="stat-content">
              <span className="stat-value">{stats.activeLeaks}</span>
              <span className="stat-label">Active Leaks</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="dashboard-grid">
        {/* Left Column - Charts */}
        <div className="charts-section">
          {/* Live Flow Chart */}
          <div className="chart-card">
            <div className="chart-header">
              <h3>📈 Live Flow Rate</h3>
              <select 
                value={selectedZone} 
                onChange={(e) => setSelectedZone(e.target.value)}
                className="zone-selector"
              >
                <option value="All">All Zones</option>
                <option value="Zone A">Zone A</option>
                <option value="Zone B">Zone B</option>
                <option value="Zone C">Zone C</option>
              </select>
            </div>
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={liveData.slice(-50)}>
                <defs>
                  <linearGradient id="flowGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#2a3a4a" />
                <XAxis 
                  dataKey="timestamp" 
                  stroke="#9ca3af"
                  tickFormatter={(ts) => format(new Date(ts), 'HH:mm:ss')}
                />
                <YAxis stroke="#9ca3af" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#1a2a3a', 
                    border: '1px solid #3b82f6',
                    borderRadius: '8px'
                  }}
                />
                <Area 
                  type="monotone" 
                  dataKey="flow" 
                  stroke="#3b82f6" 
                  fill="url(#flowGradient)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Pressure Chart */}
          <div className="chart-card">
            <h3>📊 Pressure Monitoring</h3>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={liveData.slice(-50)}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2a3a4a" />
                <XAxis 
                  dataKey="timestamp" 
                  stroke="#9ca3af"
                  tickFormatter={(ts) => format(new Date(ts), 'HH:mm:ss')}
                />
                <YAxis stroke="#9ca3af" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#1a2a3a', 
                    border: '1px solid #10b981',
                    borderRadius: '8px'
                  }}
                />
                <Line 
                  type="monotone" 
                  dataKey="pressure" 
                  stroke="#10b981" 
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Zone Status Cards */}
          <div className="zones-container">
            {zones.map(zone => (
              <div 
                key={zone.zone} 
                className={`zone-card ${zone.status}`}
                style={{ borderColor: getStatusColor(zone.status) }}
              >
                <div className="zone-header">
                  <span className="zone-name">{zone.zone}</span>
                  <span 
                    className="zone-status"
                    style={{ backgroundColor: getStatusColor(zone.status) }}
                  >
                    {zone.status === 'leak' ? '⚠️ Leak' : '✅ Normal'}
                  </span>
                </div>
                <div className="zone-metrics">
                  <div className="metric">
                    <span className="metric-label">Flow</span>
                    <span className="metric-value">{zone.flow} L/min</span>
                  </div>
                  <div className="metric">
                    <span className="metric-label">Pressure</span>
                    <span className="metric-value">{zone.pressure} PSI</span>
                  </div>
                  <div className="metric">
                    <span className="metric-label">Confidence</span>
                    <span className="metric-value">{(zone.confidence * 100).toFixed(1)}%</span>
                  </div>
                </div>
                {zone.status === 'leak' && (
                  <div className="zone-alert">
                    <span>🚨 Leak detected! Confidence: {(zone.confidence * 100).toFixed(0)}%</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Right Column - Digital Twin & Alerts */}
        <div className="right-section">
          {/* Digital Twin Visualization */}
          <div className="digital-twin-container">
            <DigitalTwin 
              zones={zones} 
              alerts={alerts}
              onZoneClick={(zone) => setSelectedZone(zone)}
            />
          </div>

          {/* Alerts Panel */}
          <div className="alerts-panel">
            <div className="alerts-header">
              <h3>🚨 Recent Alerts</h3>
              <span className="alert-count">{alerts.length}</span>
            </div>
            <div className="alerts-list">
              {alerts.slice(0, 5).map((alert, idx) => (
                <div 
                  key={alert.id || idx} 
                  className={`alert-item ${getSeverityClass(alert.severity || 5)}`}
                >
                  <div className="alert-icon">
                    {alert.anomaly_type === 'burst' ? '💥' : 
                     alert.anomaly_type === 'major_leak' ? '⚠️' : '📋'}
                  </div>
                  <div className="alert-content">
                    <div className="alert-title">
                      {alert.zone} - {alert.anomaly_type || 'Leak'}
                    </div>
                    <div className="alert-time">
                      {format(new Date(alert.timestamp), 'HH:mm:ss')}
                    </div>
                    <div className="alert-message">{alert.message}</div>
                    {alert.recommendation && (
                      <div className="alert-recommendation">
                        💡 {alert.recommendation}
                      </div>
                    )}
                  </div>
                  <div className="alert-confidence">
                    {(alert.confidence * 100).toFixed(0)}%
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Analytics Summary */}
          {analytics && (
            <div className="analytics-panel">
              <h3>📊 Daily Analytics</h3>
              <div className="analytics-grid">
                {Object.entries(analytics).map(([zone, data]) => (
                  <div key={zone} className="analytics-card">
                    <div className="analytics-zone">{zone}</div>
                    <div className="analytics-stats">
                      <div>Avg Flow: {data.avg_flow} L/min</div>
                      <div>Water Usage: {data.estimated_usage_liters} L</div>
                      <div>Anomaly Rate: {data.anomaly_rate}%</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Voice Alert Toggle */}
      <div className="voice-control">
        <button 
          className="voice-toggle"
          onClick={() => {
            const utterance = new SpeechSynthesisUtterance(
              `System status: ${stats.activeLeaks} active leaks detected. Water saved: ${stats.totalWaterSaved} liters.`
            );
            window.speechSynthesis.speak(utterance);
          }}
        >
          🔊 Voice Report
        </button>
      </div>
    </div>
  );
};

export default EnhancedDashboard;