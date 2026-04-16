# Backend — Python Flask + ML Model

## Quick Start

```bash
# 1. Install dependencies
pip install -r requirements.txt

# 2. Start server (auto-trains ML model on startup)
python app.py
```

## Architecture

```
app.py          ← Flask HTTP server + background data thread
  ├── simulator.py   ← Generates realistic sensor data every 1s
  └── ml_model.py    ← Isolation Forest anomaly detection
```

## REST API (port 5000)

| Endpoint | Description |
|----------|-------------|
| `GET /api/health` | Health check |
| `GET /api/data` | Latest all-zone readings with ML results |
| `GET /api/data?zone=Zone+A` | Single zone data |
| `POST /api/predict` | `{"flow": 25, "pressure": 50}` → anomaly result |
| `GET /api/history?limit=100&zone=Zone+B` | Historical readings |
| `GET /api/alerts?limit=50` | Anomaly alert log |
| `GET /api/zones` | Per-zone status summary |
| `GET /api/analytics` | Usage stats aggregate |
| `GET /api/stream` | SSE stream (real-time push) |

## ML Model Details

- **Algorithm**: `sklearn.ensemble.IsolationForest`
- **n_estimators**: 150
- **contamination**: 0.10
- **Features**: `[flow, pressure, Δflow, Δpressure, flow/pressure]`
- Training: 5,000 synthetic samples generated at startup
- Confidence: normalized from Isolation Forest `score_samples()`
