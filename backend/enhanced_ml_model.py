# backend/enhanced_ml_model.py
"""
Advanced ML Model with:
1. Isolation Forest for anomaly detection
2. Pattern classification for leak types
3. Feature importance analysis
4. Severity scoring
5. Actionable recommendations
"""

import numpy as np
from sklearn.ensemble import IsolationForest
from sklearn.preprocessing import StandardScaler
from collections import deque
import warnings
warnings.filterwarnings('ignore')

class EnhancedWaterML:
    def __init__(self):
        self.isolation_forest = None
        self.scaler = StandardScaler()
        self.is_trained = False
        self.feature_history = deque(maxlen=100)
        
    def _extract_advanced_features(self, flow, pressure, prev_flow=None, prev_pressure=None):
        """Extract sophisticated features for better anomaly detection"""
        features = []
        
        # Basic features
        features.append(flow)
        features.append(pressure)
        
        # Delta features
        flow_delta = (flow - prev_flow) if prev_flow else 0
        pressure_delta = (pressure - prev_pressure) if prev_pressure else 0
        features.append(flow_delta)
        features.append(pressure_delta)
        
        # Ratio features
        fp_ratio = flow / (pressure + 1e-9)
        features.append(fp_ratio)
        
        # Rate of change features
        if len(self.feature_history) >= 5:
            recent_flows = [f[0] for f in list(self.feature_history)[-5:]]
            flow_trend = np.polyfit(range(5), recent_flows, 1)[0]
            features.append(flow_trend)
            
            recent_pressures = [f[1] for f in list(self.feature_history)[-5:]]
            pressure_trend = np.polyfit(range(5), recent_pressures, 1)[0]
            features.append(pressure_trend)
        else:
            features.append(0)
            features.append(0)
            
        # Volatility features
        if len(self.feature_history) >= 10:
            recent_flows = [f[0] for f in list(self.feature_history)[-10:]]
            flow_std = np.std(recent_flows)
            features.append(flow_std)
        else:
            features.append(0)
            
        # Energy features (flow * pressure = power)
        power = flow * pressure
        features.append(power)
        
        return np.array(features).reshape(1, -1)
    
    def _classify_anomaly_pattern(self, flow, pressure, flow_history, pressure_history):
        """Classify the type of anomaly based on patterns"""
        if len(flow_history) < 5:
            return "unknown"
            
        avg_flow = np.mean(flow_history[-10:]) if len(flow_history) >= 10 else flow
        avg_pressure = np.mean(pressure_history[-10:]) if len(pressure_history) >= 10 else pressure
        
        flow_spike = flow > avg_flow * 1.5
        pressure_drop = pressure < avg_pressure * 0.7
        gradual_increase = len(flow_history) >= 20 and np.polyfit(range(20), list(flow_history)[-20:], 1)[0] > 0.1
        
        if flow_spike and pressure_drop:
            return "burst"
        elif flow_spike and not pressure_drop:
            return "major_leak"
        elif gradual_increase:
            return "seepage"
        elif pressure < avg_pressure * 0.8 and flow < avg_flow * 0.9:
            return "blockage"
        else:
            return "anomaly"
    
    def train(self, n_samples=5000):
        """Train the enhanced ML model"""
        print("[Enhanced ML] Training advanced model...")
        
        rng = np.random.default_rng(42)
        
        normal_flows = rng.uniform(22, 28, n_samples) + rng.normal(0, 0.5, n_samples)
        normal_pressures = rng.uniform(45, 55, n_samples) + rng.normal(0, 1.0, n_samples)
        
        X = []
        prev_flow, prev_pressure = None, None
        
        for flow, pressure in zip(normal_flows, normal_pressures):
            features = self._extract_advanced_features(flow, pressure, prev_flow, prev_pressure)
            X.append(features.flatten())
            prev_flow, prev_pressure = flow, pressure
            self.feature_history.append([flow, pressure])
            
        X = np.array(X)
        X_scaled = self.scaler.fit_transform(X)
        
        self.isolation_forest = IsolationForest(
            n_estimators=200,
            contamination=0.03,
            random_state=42,
            bootstrap=True,
            max_samples='auto'
        )
        self.isolation_forest.fit(X_scaled)
        
        self.is_trained = True
        self.feature_history.clear()
        
        print(f"[Enhanced ML] Training complete ✅ (Features: {X.shape[1]} dimensions)")
        
    def predict(self, flow, pressure):
        """Enhanced prediction with pattern classification"""
        if not self.is_trained:
            self.train()
            
        flow_history = [f[0] for f in self.feature_history] if self.feature_history else [flow]
        pressure_history = [f[1] for f in self.feature_history] if self.feature_history else [pressure]
        
        prev_flow = flow_history[-1] if flow_history else None
        prev_pressure = pressure_history[-1] if pressure_history else None
        
        features = self._extract_advanced_features(flow, pressure, prev_flow, prev_pressure)
        features_scaled = self.scaler.transform(features)
        
        score = self.isolation_forest.score_samples(features_scaled)[0]
        pred = self.isolation_forest.predict(features_scaled)[0]
        
        is_anomaly = pred == -1
        confidence = 1 / (1 + np.exp(-abs(score) * 2))
        
        anomaly_type = "normal"
        if is_anomaly:
            anomaly_type = self._classify_anomaly_pattern(
                flow, pressure, 
                flow_history + [flow], 
                pressure_history + [pressure]
            )
            
        feature_importance = self._analyze_feature_importance(features_scaled[0])
        self.feature_history.append([flow, pressure])
        recommendation = self._generate_recommendation(anomaly_type, flow, pressure)
        
        return {
            "anomaly": is_anomaly,
            "confidence": round(confidence, 3),
            "score": round(float(score), 5),
            "anomaly_type": anomaly_type,
            "feature_importance": feature_importance,
            "recommendation": recommendation,
            "severity": self._calculate_severity(anomaly_type, confidence, flow, pressure)
        }
    
    def _analyze_feature_importance(self, features):
        feature_names = ["Flow Rate", "Pressure", "Flow Delta", "Pressure Delta", 
                        "F/P Ratio", "Flow Trend", "Pressure Trend", "Flow Volatility", "Power"]
        
        importance = {}
        for i, name in enumerate(feature_names[:len(features)]):
            importance[name] = abs(features[i])
            
        max_val = max(importance.values()) if importance.values() else 1
        for key in importance:
            importance[key] = round(importance[key] / max_val, 3)
            
        sorted_importance = dict(sorted(importance.items(), key=lambda x: x[1], reverse=True)[:3])
        return sorted_importance
    
    def _calculate_severity(self, anomaly_type, confidence, flow, pressure):
        if anomaly_type == "normal":
            return 0
            
        base_severity = confidence * 10
        
        if anomaly_type == "burst":
            base_severity = min(10, base_severity * 1.5)
        elif anomaly_type == "major_leak":
            base_severity = min(10, base_severity * 1.3)
        elif anomaly_type == "seepage":
            base_severity = max(3, base_severity * 0.7)
            
        if flow > 40:
            base_severity += 1
        if pressure < 30:
            base_severity += 1
            
        return round(min(10, base_severity), 1)
    
    def _generate_recommendation(self, anomaly_type, flow, pressure):
        recommendations = {
            "burst": "🚨 IMMEDIATE ACTION: Major pipe burst detected. Shut off main valve and contact emergency repair team.",
            "major_leak": "⚠️ URGENT: Significant leak detected. Dispatch inspection team within 30 minutes.",
            "seepage": "📋 SCHEDULE: Minor seepage detected. Plan maintenance within 48 hours.",
            "blockage": "🔧 MAINTENANCE: Possible pipe blockage. Schedule cleaning.",
            "normal": "✅ System operating normally."
        }
        return recommendations.get(anomaly_type, "🔍 Investigation recommended.")

    def forecast_next_values(self, steps=5):
        """Forecast future flow and pressure values"""
        if len(self.feature_history) < 10:
            return None
            
        flows = [f[0] for f in self.feature_history]
        pressures = [f[1] for f in self.feature_history]
        
        # Polynomial regression forecast
        x = np.arange(len(flows))
        flow_coeffs = np.polyfit(x[-20:], flows[-20:], 2) if len(flows) >= 20 else np.polyfit(x, flows, 1)
        pressure_coeffs = np.polyfit(x[-20:], pressures[-20:], 2) if len(pressures) >= 20 else np.polyfit(x, pressures, 1)
        
        forecast_flows = []
        forecast_pressures = []
        
        for i in range(1, steps + 1):
            future_x = len(flows) + i
            if len(flow_coeffs) == 3:  # Quadratic
                f_flow = flow_coeffs[0] * future_x**2 + flow_coeffs[1] * future_x + flow_coeffs[2]
                f_pressure = pressure_coeffs[0] * future_x**2 + pressure_coeffs[1] * future_x + pressure_coeffs[2]
            else:  # Linear
                f_flow = flow_coeffs[0] * future_x + flow_coeffs[1]
                f_pressure = pressure_coeffs[0] * future_x + pressure_coeffs[1]
                
            forecast_flows.append(max(0, f_flow))
            forecast_pressures.append(max(0, f_pressure))
            
        return {
            "flows": [round(f, 2) for f in forecast_flows],
            "pressures": [round(p, 2) for p in forecast_pressures],
            "risk_level": self._assess_forecast_risk(forecast_flows, forecast_pressures)
        }
    
    def _assess_forecast_risk(self, flows, pressures):
        """Assess risk level from forecasted values"""
        risk_score = 0
        for f, p in zip(flows, pressures):
            if f > 35 or p < 35:
                risk_score += 2
            elif f > 30 or p < 40:
                risk_score += 1
                
        if risk_score >= 6:
            return "high"
        elif risk_score >= 3:
            return "medium"
        else:
            return "low"

# Create global instance
enhanced_ml = EnhancedWaterML()

# Export functions for compatibility
def train():
    return enhanced_ml.train()

def predict(flow, pressure):
    return enhanced_ml.predict(flow, pressure)

def forecast(steps=5):
    return enhanced_ml.forecast_next_values(steps)

__all__ = ['enhanced_ml', 'train', 'predict', 'forecast']