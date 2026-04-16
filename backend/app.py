# backend/app.py
import threading
import time
import json
from datetime import datetime, timezone
from flask import Flask, jsonify, request, Response
from flask_cors import CORS

from simulator import generate_all_zones, get_history, get_daily_analytics, ZONES

# Try to import enhanced ML model first, fallback to basic
try:
    from enhanced_ml_model import predict, train, forecast
    print("[INFO] Using Enhanced ML Model ✅")
except ImportError:
    from ml_model import train, predict
    print("[INFO] Using Basic ML Model")

app = Flask(__name__)
CORS(app, resources={r"/api/*": {"origins": "*"}})

_latest_readings = {}
_latest_lock = threading.Lock()

_alerts = []
MAX_ALERTS = 200

_sse_clients = []

ALERT_COOLDOWN = 8
MIN_CONFIDENCE = 0.75
_last_alert_time = {}


def _fmt_time(iso_str):
    try:
        dt = datetime.fromisoformat(iso_str)
        return dt.strftime("%H:%M:%S")
    except:
        return iso_str


def _now():
    return datetime.now(timezone.utc).isoformat()


def _notify_sse(data):
    dead = []
    for q in list(_sse_clients):
        try:
            q.put_nowait(data)
        except:
            dead.append(q)
    for q in dead:
        try:
            _sse_clients.remove(q)
        except:
            pass


def _data_loop():
    while True:
        readings = generate_all_zones()
        enriched = []

        for r in readings:
            ml = predict(r["flow"], r["pressure"])

            full = {
                "id": str(r["id"]),
                "zone": str(r["zone"]),
                "flow": float(r["flow"]),
                "pressure": float(r["pressure"]),
                "timestamp": str(r["timestamp"]),
                "anomaly": bool(ml.get("anomaly", False)),
                "confidence": float(ml.get("confidence", 0)),
                "score": float(ml.get("score", 0)),
                "anomaly_type": ml.get("anomaly_type", "unknown"),
                "severity": ml.get("severity", 0),
                "recommendation": ml.get("recommendation", ""),
                "feature_importance": ml.get("feature_importance", {})
            }
            
            # Incorporate forecasting
            fcast = forecast()
            if fcast:
                full["forecast"] = fcast
                full["predictive_risk"] = fcast["risk_level"]
            else:
                full["forecast"] = None
                full["predictive_risk"] = "low"

            enriched.append(full)

            # Alert logic
            now_ts = time.time()
            zone = r["zone"]

            should_alert = (
                full["anomaly"]
                and float(ml.get("confidence", 0)) >= MIN_CONFIDENCE
                and (
                    zone not in _last_alert_time
                    or now_ts - _last_alert_time[zone] > ALERT_COOLDOWN
                )
            )

            if should_alert:
                _last_alert_time[zone] = now_ts

                alert = {
                    "id": str(r["id"]),
                    "timestamp": str(r["timestamp"]),
                    "zone": str(zone),
                    "flow": float(r["flow"]),
                    "pressure": float(r["pressure"]),
                    "confidence": full["confidence"],
                    "severity": full["severity"],
                    "anomaly_type": full["anomaly_type"],
                    "recommendation": full["recommendation"],
                    "message": f"⚠ Leak detected in {zone} (Severity: {full['severity']}/10)"
                }

                with _latest_lock:
                    _alerts.append(alert)
                    if len(_alerts) > MAX_ALERTS:
                        _alerts.pop(0)

        with _latest_lock:
            for full in enriched:
                _latest_readings[full["zone"]] = full

        payload = json.dumps(
            {"readings": enriched, "timestamp": _now()},
            default=str
        )

        _notify_sse(payload)
        time.sleep(1)


@app.route("/api/health")
def health():
    return jsonify({"status": "ok", "time": _now()})


@app.route("/api/data")
def get_data():
    zone = request.args.get("zone")
    with _latest_lock:
        if zone:
            return jsonify(_latest_readings.get(zone, {}))
        return jsonify(list(_latest_readings.values()))


@app.route("/api/history")
def history():
    zone = request.args.get("zone")
    limit = int(request.args.get("limit", 100))
    return jsonify(get_history(limit=limit, zone=zone))


@app.route("/api/alerts")
def alerts():
    limit = int(request.args.get("limit", 50))
    with _latest_lock:
        return jsonify(list(reversed(_alerts[-limit:])))


@app.route("/api/zones")
def zones():
    with _latest_lock:
        result = []
        for zone in ZONES:
            r = _latest_readings.get(zone, {})
            result.append({
                "zone": zone,
                "status": "leak" if r.get("anomaly") else "normal",
                "flow": r.get("flow", 0),
                "pressure": r.get("pressure", 0),
                "confidence": r.get("confidence", 0),
                "severity": r.get("severity", 0),
                "predictive_risk": r.get("predictive_risk", "low"),
                "last_updated": r.get("timestamp", ""),
            })
        return jsonify(result)


@app.route("/api/analytics")
def analytics():
    return jsonify(get_daily_analytics())


@app.route("/api/stream")
def stream():
    import queue
    q = queue.Queue(maxsize=30)
    _sse_clients.append(q)

    def generate():
        yield "data: {\"connected\": true}\n\n"
        while True:
            try:
                data = q.get(timeout=30)
                yield f"data: {data}\n\n"
            except:
                yield ": keepalive\n\n"

    return Response(generate(), mimetype="text/event-stream")


def startup():
    print("=" * 55)
    print("  AI Water Monitoring System — Backend starting …")
    print("=" * 55)

    train()

    t = threading.Thread(target=_data_loop, daemon=True)
    t.start()

    print("[API] Server ready at http://localhost:5001")
    print("=" * 55)


if __name__ == "__main__":
    startup()
    app.run(host="0.0.0.0", port=5001, debug=False)