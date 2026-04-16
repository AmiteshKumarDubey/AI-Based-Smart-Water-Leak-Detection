# 💧 AquaSense AI — Smart Water Monitoring & Leakage Detection System

> *"An AI-powered smart water management system that detects leaks in real-time using simulated IoT data and machine learning."*

---

## 🏗 Project Structure

```
hackathon winner/
├── backend/          # Python Flask API + ML + Simulator
│   ├── app.py        # Main Flask server (port 5000)
│   ├── simulator.py  # Water data generator (multi-zone)
│   ├── ml_model.py   # Isolation Forest anomaly detection
│   └── requirements.txt
└── frontend/         # React + Vite dashboard (port 5173)
    └── src/
        ├── App.jsx
        └── components/
            ├── Dashboard.jsx
            ├── LiveChart.jsx     # Dual-axis real-time chart
            ├── ZoneCard.jsx      # Zone status with ML confidence
            ├── AlertPanel.jsx    # Live anomaly log
            ├── AlertToast.jsx    # Popup notifications
            ├── LogTable.jsx      # Sensor data table
            ├── ZoneMap.jsx       # SVG pipeline map
            └── Analytics.jsx     # Usage stats + bar chart
```

---

## ⚙️ Setup & Run

### Step 1 — Backend (Python Flask + ML)

```bash
cd backend

# Create virtual environment (recommended)
python3 -m venv venv
source venv/bin/activate      # Mac/Linux
# venv\Scripts\activate       # Windows

# Install Python dependencies
pip install -r requirements.txt

# Start the Flask server (trains ML model on launch)
python app.py
```

> Backend runs at **http://localhost:5000**
> ML model (Isolation Forest) trains automatically in ~2 seconds on startup.

---

### Step 2 — Frontend (React)

```bash
cd frontend

# Install Node dependencies
npm install

# Start development server
npm run dev
```

> Frontend runs at **http://localhost:5173**

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Server health check |
| GET | `/api/data` | Latest readings for all zones |
| GET | `/api/data?zone=Zone A` | Latest reading for specific zone |
| POST | `/api/predict` | Custom anomaly detection `{flow, pressure}` |
| GET | `/api/history?limit=100` | Recent sensor history |
| GET | `/api/alerts?limit=50` | Recent anomaly alerts |
| GET | `/api/zones` | Per-zone status summary |
| GET | `/api/analytics` | Usage statistics & aggregates |
| GET | `/api/stream` | Server-Sent Events real-time stream |

---

## 🧠 ML Model Details

- **Algorithm**: Isolation Forest (scikit-learn)
- **Training**: 5,000 synthetic normal readings on startup
- **Features**: flow, pressure, flow_delta, pressure_delta, flow/pressure ratio
- **Contamination**: 10% (expected anomaly fraction)
- **Output**: `{ anomaly: bool, confidence: 0–1, score: float }`

---

## 🎯 Anomaly Types Simulated

| Type | Flow Effect | Pressure Effect |
|------|------------|-----------------|
| `high_flow` | +15–30 L/min spike | -5–15 PSI drop |
| `low_pressure` | +8–18 L/min rise | -20–35 PSI drop |
| `burst` | +40–60 L/min surge | -30–45 PSI drop |

Anomalies are injected with **~15% probability** per reading, lasting 3–8 seconds.

---

## 📊 Dashboard Features

- ✅ Live dual-axis chart (Flow + Pressure) with zone filter
- ✅ 3 zone status cards with ML confidence bars
- ✅ Red pulsing animations on leak detection
- ✅ Sliding toast alerts for new leaks
- ✅ Alert log panel with leak details
- ✅ SVG pipeline map with animated leak markers
- ✅ Sensor data table (last 50 readings, anomalies highlighted)
- ✅ Analytics: usage stats, leak rate, worst zone, per-zone bar chart

---

## 🖥 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite 5, Recharts |
| Backend | Python 3.10+, Flask 3, Flask-CORS |
| ML | scikit-learn (Isolation Forest), NumPy |
| Styling | Vanilla CSS (dark theme, CSS variables) |
