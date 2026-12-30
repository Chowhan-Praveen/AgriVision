"""
Phase 5 AI/ML services:
1. Weather-based disease risk prediction (epidemiological rules — NOT a confirmed diagnosis).
2. Yield & itemized profit estimation with explicit uncertainty range & assumptions.
"""

from __future__ import annotations

from typing import Any


def predict_disease_risk(payload: dict[str, Any]) -> dict[str, Any]:
    crop = str(payload.get("crop") or "Paddy").strip()
    stage = str(payload.get("growthStage") or "Vegetative").strip()
    temp = float(payload.get("temperatureC") if payload.get("temperatureC") is not None else 29.0)
    humidity = float(payload.get("humidityPct") if payload.get("humidityPct") is not None else 75.0)
    rainfall = float(payload.get("rainfallMm") if payload.get("rainfallMm") is not None else 5.0)

    c_low = crop.lower()
    alerts: list[dict[str, Any]] = []

    if "paddy" in c_low or "rice" in c_low:
        if humidity >= 80 and 20 <= temp <= 30:
            score = min(95, round(55 + (humidity - 80) * 1.8 + min(rainfall, 15)))
            alerts.append({
                "disease": "Rice Blast (Magnaporthe oryzae)",
                "riskLevel": "HIGH" if score >= 75 else "MODERATE",
                "riskScore": score,
                "triggers": [f"Humidity {humidity}% (>=80%)", f"Temperature {temp}°C (20–30°C optimal window)", f"Rainfall {rainfall} mm"],
                "preventiveActions": ["Avoid excess nitrogen top-dressing", "Ensure proper field drainage", "Scout lower leaves for spindle-shaped lesions"],
            })
        if rainfall >= 8 and 25 <= temp <= 34:
            alerts.append({
                "disease": "Bacterial Leaf Blight Risk",
                "riskLevel": "MODERATE",
                "riskScore": 62,
                "triggers": [f"Rainfall {rainfall} mm promotes water-splash spread", f"Warm temperature {temp}°C"],
                "preventiveActions": ["Drain standing water periodically", "Avoid field operations when foliage is wet"],
            })

    if "chili" in c_low or "chilli" in c_low:
        if humidity >= 75 and rainfall >= 4:
            score = min(92, round(50 + (humidity - 75) * 1.5 + min(rainfall, 20)))
            alerts.append({
                "disease": "Anthracnose / Fruit Rot Risk",
                "riskLevel": "HIGH" if score >= 75 else "MODERATE",
                "riskScore": score,
                "triggers": [f"High humidity {humidity}%", f"Recent rainfall {rainfall} mm"],
                "preventiveActions": ["Remove infected pods promptly", "Improve canopy airflow", "Avoid overhead irrigation"],
            })
        if temp >= 32 and humidity <= 55:
            alerts.append({
                "disease": "Thrips & Mite Infestation Risk",
                "riskLevel": "MODERATE",
                "riskScore": 60,
                "triggers": [f"Hot dry weather ({temp}°C, {humidity}% RH)"],
                "preventiveActions": ["Install blue/yellow sticky traps", "Monitor leaf curling on young shoots"],
            })

    if "cotton" in c_low:
        if humidity >= 70 and 24 <= temp <= 34:
            alerts.append({
                "disease": "Pink Bollworm & Boll Rot Risk",
                "riskLevel": "MODERATE",
                "riskScore": 64,
                "triggers": [f"Warm humid spell ({temp}°C, {humidity}% RH)", f"Growth stage: {stage}"],
                "preventiveActions": ["Use pheromone traps to monitor moth counts", "Inspect squares and flowers weekly"],
            })

    if "tomato" in c_low:
        if humidity >= 75 and 18 <= temp <= 28:
            score = min(94, round(58 + (humidity - 75) * 1.6 + min(rainfall, 15)))
            alerts.append({
                "disease": "Early / Late Blight Risk",
                "riskLevel": "HIGH" if score >= 75 else "MODERATE",
                "riskScore": score,
                "triggers": [f"High humidity {humidity}%", f"Temperature {temp}°C favors fungal spore germination"],
                "preventiveActions": ["Stake plants and mulch soil to prevent splash", "Prune lower senescing leaves"],
            })

    if not alerts:
        alerts.append({
            "disease": "Low General Disease Pressure",
            "riskLevel": "LOW",
            "riskScore": 25,
            "triggers": [f"Weather ({temp}°C, {humidity}% RH, {rainfall} mm rain) outside high-risk thresholds"],
            "preventiveActions": ["Continue routine weekly scouting"],
        })

    return {
        "crop": crop,
        "growthStage": stage,
        "disclaimer": (
            "This is a weather-based disease RISK estimate, NOT a confirmed diagnosis. "
            "Upload a leaf photo or consult a local agricultural officer before applying chemicals."
        ),
        "dataSource": "RULE_BASED_RISK_MODEL",
        "weatherInputs": {"temperatureC": temp, "humidityPct": humidity, "rainfallMm": rainfall},
        "risks": alerts,
    }


CROP_ECONOMICS: dict[str, dict[str, Any]] = {
    "paddy": {"yieldQtl": 22.0, "priceQtl": 2300, "seed": 1800, "fertilizer": 5200, "pesticide": 2400, "labor": 7800, "irrigation": 2800, "harvest": 3200, "transport": 1300},
    "cotton": {"yieldQtl": 8.5, "priceQtl": 7100, "seed": 2200, "fertilizer": 6000, "pesticide": 4800, "labor": 8500, "irrigation": 2500, "harvest": 2600, "transport": 1400},
    "maize": {"yieldQtl": 24.0, "priceQtl": 2150, "seed": 1600, "fertilizer": 4800, "pesticide": 2200, "labor": 5200, "irrigation": 1800, "harvest": 1900, "transport": 1000},
    "chili": {"yieldQtl": 18.0, "priceQtl": 11500, "seed": 4500, "fertilizer": 11500, "pesticide": 9500, "labor": 14000, "irrigation": 4500, "harvest": 5500, "transport": 2500},
    "tomato": {"yieldQtl": 95.0, "priceQtl": 1200, "seed": 3800, "fertilizer": 9000, "pesticide": 6200, "labor": 11500, "irrigation": 3500, "harvest": 4800, "transport": 3200},
    "red gram": {"yieldQtl": 6.5, "priceQtl": 7400, "seed": 1200, "fertilizer": 2400, "pesticide": 1800, "labor": 3800, "irrigation": 800, "harvest": 1600, "transport": 900},
    "groundnut": {"yieldQtl": 9.0, "priceQtl": 6400, "seed": 4200, "fertilizer": 3500, "pesticide": 2000, "labor": 5200, "irrigation": 1600, "harvest": 1700, "transport": 800},
}


def estimate_yield_and_profit(payload: dict[str, Any]) -> dict[str, Any]:
    crop = str(payload.get("cropName") or payload.get("crop") or "Paddy").strip()
    area = max(0.1, float(payload.get("areaAcres") or 1.0))
    rainfall = float(payload.get("rainfallMm") if payload.get("rainfallMm") is not None else 100.0)
    temp = float(payload.get("temperatureC") if payload.get("temperatureC") is not None else 28.0)
    custom_price = payload.get("expectedPricePerQtl")

    key = next((k for k in CROP_ECONOMICS if k in crop.lower()), "paddy")
    base = CROP_ECONOMICS[key]

    rain_factor = max(0.75, min(1.15, rainfall / 100.0))
    temp_factor = max(0.80, min(1.10, 1.0 - abs(temp - 28.0) / 45.0))
    factor = round(rain_factor * temp_factor, 3)

    yield_per_acre = round(base["yieldQtl"] * factor, 2)
    total_yield = round(yield_per_acre * area, 2)
    low_yield = round(total_yield * 0.85, 2)
    high_yield = round(total_yield * 1.15, 2)

    price = float(custom_price) if custom_price not in (None, "") else float(base["priceQtl"])
    costs = {
        "seed": round(base["seed"] * area),
        "fertilizer": round(base["fertilizer"] * area),
        "pesticide": round(base["pesticide"] * area),
        "labor": round(base["labor"] * area),
        "irrigation": round(base["irrigation"] * area),
        "harvesting": round(base["harvest"] * area),
        "transportation": round(base["transport"] * area),
    }
    total_cost = sum(costs.values())
    revenue = round(total_yield * price)
    net_profit = revenue - total_cost

    return {
        "cropName": crop,
        "areaAcres": area,
        "yieldPerAcreQtl": yield_per_acre,
        "totalExpectedYieldQtl": total_yield,
        "yieldRangeQtl": {"low": low_yield, "high": high_yield},
        "expectedPricePerQtlInr": price,
        "costBreakdownInr": costs,
        "totalCostInr": total_cost,
        "estimatedRevenueInr": revenue,
        "estimatedNetProfitInr": net_profit,
        "netProfitRangeInr": {
            "low": round(low_yield * price) - total_cost,
            "high": round(high_yield * price) - total_cost,
        },
        "dataSource": "ESTIMATED_BASELINE_MODEL",
        "assumptions": [
            "Yield baselines reflect indicative Telangana averages scaled by weather factors (±15% uncertainty band).",
            "Cost items are indicative per-acre estimates in INR; adjust selling price using live Market Intelligence.",
            "Production and profit are NEVER guaranteed.",
        ],
    }
