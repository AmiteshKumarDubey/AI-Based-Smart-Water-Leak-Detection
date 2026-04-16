"""
Water Data Simulator
Simulates realistic water flow and pressure readings with random anomaly injection.
"""

import random
import time
import uuid
from datetime import datetime, timezone
from typing import Optional, List, Dict


ZONES = ["Zone A", "Zone B", "Zone C"]

# Normal operating ranges
NORMAL_FLOW_MIN = 20.0
NORMAL_FLOW_MAX = 30.0
NORMAL_PRESSURE_MIN = 40.0
NORMAL_PRESSURE_MAX = 60.0

# Anomaly injection probability per reading
ANOMALY_PROBABILITY = 0.02

# Trend state per zone (for realistic seasonal shifts)
_zone_state = {
    zone: {"flow_offset": 0.0, "pressure_offset": 0.0, "anomaly_active": False}
    for zone in ZONES
}

# In-memory circular buffer of recent readings
_history = []
MAX_HISTORY = 300  # ~5 minutes of data at 1 reading/sec


def _add_noise(value: float, scale: float = 0.5) -> float:
    """Add Gaussian noise to a value."""
    return value + random.gauss(0, scale)


def _inject_anomaly(zone: str, flow: float, pressure: float):
    """
    Randomly inject an anomaly into the reading.
    Returns (flow, pressure, is_anomaly, anomaly_type).
    """
    anomaly_type = None
    state = _zone_state[zone]

    # Decide whether to inject anomaly
    if not state["anomaly_active"] and random.random() < ANOMALY_PROBABILITY:
        state["anomaly_active"] = True
        # Choose anomaly type
        anomaly_choice = random.choice(["high_flow", "low_pressure", "burst"])
        state["anomaly_type"] = anomaly_choice
        state["anomaly_duration"] = random.randint(3, 8)  # seconds
        state["anomaly_counter"] = 0

    if state["anomaly_active"]:
        anomaly_type = state["anomaly_type"]
        state["anomaly_counter"] += 1

        if anomaly_type == "high_flow":
            # Sudden surge in flow → pipe leak
            flow += random.uniform(15, 30)
            pressure -= random.uniform(5, 15)
        elif anomaly_type == "low_pressure":
            # Sudden pressure drop → blockage or leak
            pressure -= random.uniform(20, 35)
            flow += random.uniform(8, 18)
        elif anomaly_type == "burst":
            # Pipe burst: very high flow, very low pressure
            flow += random.uniform(40, 60)
            pressure -= random.uniform(30, 45)

        if state["anomaly_counter"] >= state["anomaly_duration"]:
            state["anomaly_active"] = False

    return flow, pressure, anomaly_type is not None, anomaly_type


def generate_reading(zone: Optional[str] = None) -> dict:
    """
    Generate a single simulated sensor reading for a zone.
    """
    if zone is None:
        zone = random.choice(ZONES)

    # Base values with smooth drift
    state = _zone_state[zone]
    state["flow_offset"] = max(-3, min(3, state["flow_offset"] + random.gauss(0, 0.2)))
    state["pressure_offset"] = max(-5, min(5, state["pressure_offset"] + random.gauss(0, 0.3)))

    base_flow = (NORMAL_FLOW_MIN + NORMAL_FLOW_MAX) / 2 + state["flow_offset"]
    base_pressure = (NORMAL_PRESSURE_MIN + NORMAL_PRESSURE_MAX) / 2 + state["pressure_offset"]

    flow = _add_noise(base_flow, 0.2)
    pressure = _add_noise(base_pressure, 0.3)

    flow, pressure, is_anomaly, anomaly_type = _inject_anomaly(zone, flow, pressure)

    # Clamp to physically plausible values
    flow = max(0.0, round(flow, 2))
    pressure = max(0.0, round(pressure, 2))

    reading = {
        "id": str(uuid.uuid4()),
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "flow": flow,
        "pressure": pressure,
        "zone": zone,
        "is_anomaly": is_anomaly,
        "anomaly_type": anomaly_type,
    }

    # Store in history
    _history.append(reading)
    if len(_history) > MAX_HISTORY:
        _history.pop(0)

    return reading


def generate_all_zones() -> list[dict]:
    """Generate one reading per zone simultaneously."""
    return [generate_reading(zone) for zone in ZONES]


def get_history(limit: int = 100, zone: Optional[str] = None) -> List[dict]:
    """Return recent history, optionally filtered by zone."""
    data = _history[-limit:]
    if zone:
        data = [r for r in data if r["zone"] == zone]
    return data


def get_daily_analytics() -> dict:
    """Compute aggregate analytics from in-memory history."""
    if not _history:
        return {}

    by_zone = {z: [] for z in ZONES}
    for r in _history:
        by_zone[r["zone"]].append(r)

    summary = {}
    for zone, readings in by_zone.items():
        if not readings:
            continue
        flows = [r["flow"] for r in readings]
        pressures = [r["pressure"] for r in readings]
        anomaly_count = sum(1 for r in readings if r["is_anomaly"])
        summary[zone] = {
            "avg_flow": round(sum(flows) / len(flows), 2),
            "avg_pressure": round(sum(pressures) / len(pressures), 2),
            "max_flow": round(max(flows), 2),
            "min_pressure": round(min(pressures), 2),
            "total_readings": len(readings),
            "anomaly_count": anomaly_count,
            "anomaly_rate": round(anomaly_count / len(readings) * 100, 1),
            # Estimated water usage: avg_flow (L/min) × total seconds / 60
            "estimated_usage_liters": round(
                (sum(flows) / len(flows)) * (len(readings) / 60), 1
            ),
        }
    return summary


if __name__ == "__main__":
    # Quick smoke test
    print("Simulating 5 readings...")
    for _ in range(5):
        reading = generate_reading()
        print(reading)
        time.sleep(1)
