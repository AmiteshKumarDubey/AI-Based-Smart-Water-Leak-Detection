import numpy as np
from sklearn.ensemble import IsolationForest
from sklearn.preprocessing import StandardScaler

_model = None
_scaler = None
_is_trained = False

N_TRAINING_SAMPLES = 5000
CONTAMINATION = 0.03   # 🔥 reduced false positives
RANDOM_STATE = 42
N_ESTIMATORS = 150


def _generate_training_data():
    rng = np.random.default_rng(RANDOM_STATE)

    flow = rng.uniform(22, 28, N_TRAINING_SAMPLES) + rng.normal(0, 0.5, N_TRAINING_SAMPLES)
    pressure = rng.uniform(45, 55, N_TRAINING_SAMPLES) + rng.normal(0, 1.0, N_TRAINING_SAMPLES)

    flow_delta = np.diff(flow, prepend=flow[0])
    pressure_delta = np.diff(pressure, prepend=pressure[0])
    fp_ratio = flow / (pressure + 1e-9)

    return np.column_stack([flow, pressure, flow_delta, pressure_delta, fp_ratio])


def _build_features(flow, pressure, prev_flow=None, prev_pressure=None):
    flow_delta = (flow - prev_flow) if prev_flow else 0
    pressure_delta = (pressure - prev_pressure) if prev_pressure else 0
    fp_ratio = flow / (pressure + 1e-9)

    return np.array([[flow, pressure, flow_delta, pressure_delta, fp_ratio]])


def train():
    global _model, _scaler, _is_trained

    X = _generate_training_data()
    _scaler = StandardScaler()
    X_scaled = _scaler.fit_transform(X)

    _model = IsolationForest(
        n_estimators=N_ESTIMATORS,
        contamination=CONTAMINATION,
        random_state=RANDOM_STATE
    )

    _model.fit(X_scaled)
    _is_trained = True
    print("[ML] Model trained ✅")


_prev_flow = None
_prev_pressure = None


def predict(flow, pressure):
    global _prev_flow, _prev_pressure

    if not _is_trained:
        train()

    features = _build_features(flow, pressure, _prev_flow, _prev_pressure)
    features_scaled = _scaler.transform(features)

    score = _model.score_samples(features_scaled)[0]
    pred = _model.predict(features_scaled)[0]

    is_anomaly = pred == -1

    confidence = float(np.clip((-score) / 0.8, 0, 1))
    if not is_anomaly:
        confidence = float(np.clip((score + 0.8) / 0.8, 0, 1))

    _prev_flow = flow
    _prev_pressure = pressure

    return {
        "anomaly": is_anomaly,
        "confidence": round(confidence, 2),
        "score": round(score, 5),
    }