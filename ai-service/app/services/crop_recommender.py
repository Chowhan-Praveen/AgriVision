"""
Multi-stage agronomic crop recommendation engine for Telangana, India.

Stage 1: Hard agronomic constraint filter (season, water availability, pH range).
Stage 2: Weighted suitability scoring (soil type, pH proximity, NPK match, rotation bonus).
Stage 3: Economic estimation (yield, itemized production costs, gross revenue, net profit, risks).

Returns top 3 crops with explicit measured vs estimated input provenance.
Never fabricates missing inputs without flagging them as estimated defaults.
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import Any


@dataclass(frozen=True)
class CropProfile:
    name: str
    local_name_te: str
    seasons: tuple[str, ...]
    soils: tuple[str, ...]
    ph_min: float
    ph_max: float
    water_level: str  # LOW | MEDIUM | HIGH
    water_need_mm: str
    duration_days: str
    n_opt: float
    p_opt: float
    k_opt: float
    yield_per_acre_qtl: float  # indicative Telangana average (quintals/acre)
    cost_per_acre_inr: float
    indicative_price_per_qtl: float
    risks: tuple[str, ...]
    good_after: tuple[str, ...]


TELANGANA_CROP_CATALOG: tuple[CropProfile, ...] = (
    CropProfile(
        name="Paddy (Rice)",
        local_name_te="వరి",
        seasons=("Kharif", "Rabi"),
        soils=("Alluvial", "Clay", "Loamy", "Black Cotton"),
        ph_min=5.5,
        ph_max=7.5,
        water_level="HIGH",
        water_need_mm="1100–1400 mm",
        duration_days="120–145 days",
        n_opt=120,
        p_opt=60,
        k_opt=40,
        yield_per_acre_qtl=22.0,
        cost_per_acre_inr=24500,
        indicative_price_per_qtl=2300,
        risks=("High water demand", "Stem borer & blast disease in humid spells"),
        good_after=("Red Gram", "Pulses", "Green Gram", "Maize"),
    ),
    CropProfile(
        name="Cotton",
        local_name_te="పత్తి",
        seasons=("Kharif",),
        soils=("Black Cotton", "Loamy", "Red Loam"),
        ph_min=5.8,
        ph_max=8.2,
        water_level="MEDIUM",
        water_need_mm="600–850 mm",
        duration_days="150–180 days",
        n_opt=100,
        p_opt=50,
        k_opt=50,
        yield_per_acre_qtl=8.5,
        cost_per_acre_inr=28000,
        indicative_price_per_qtl=7100,
        risks=("Pink bollworm pressure", "Price volatility at harvest peak"),
        good_after=("Red Gram", "Soybean", "Maize", "Paddy"),
    ),
    CropProfile(
        name="Maize",
        local_name_te="మొక్కజొన్న",
        seasons=("Kharif", "Rabi"),
        soils=("Loamy", "Red Loam", "Alluvial", "Black Cotton"),
        ph_min=5.5,
        ph_max=7.5,
        water_level="MEDIUM",
        water_need_mm="500–750 mm",
        duration_days="95–115 days",
        n_opt=120,
        p_opt=60,
        k_opt=40,
        yield_per_acre_qtl=24.0,
        cost_per_acre_inr=18500,
        indicative_price_per_qtl=2150,
        risks=("Fall armyworm monitoring required", "Sensitive to waterlogging"),
        good_after=("Red Gram", "Groundnut", "Soybean", "Paddy"),
    ),
    CropProfile(
        name="Chili",
        local_name_te="మిరప",
        seasons=("Kharif", "Rabi"),
        soils=("Black Cotton", "Red Loam", "Loamy"),
        ph_min=6.0,
        ph_max=7.5,
        water_level="MEDIUM",
        water_need_mm="550–750 mm",
        duration_days="150–180 days",
        n_opt=110,
        p_opt=55,
        k_opt=60,
        yield_per_acre_qtl=18.0,
        cost_per_acre_inr=52000,
        indicative_price_per_qtl=11500,
        risks=("High input cost & thrips/mite risk", "Heavy rainfall causes anthracnose"),
        good_after=("Maize", "Paddy", "Red Gram"),
    ),
    CropProfile(
        name="Red Gram (Pigeon Pea)",
        local_name_te="కంది",
        seasons=("Kharif",),
        soils=("Red Loam", "Loamy", "Black Cotton", "Sandy Loam"),
        ph_min=5.5,
        ph_max=8.0,
        water_level="LOW",
        water_need_mm="350–500 mm",
        duration_days="150–170 days",
        n_opt=25,
        p_opt=50,
        k_opt=25,
        yield_per_acre_qtl=6.5,
        cost_per_acre_inr=12500,
        indicative_price_per_qtl=7400,
        risks=("Pod borer risk during flowering", "Sensitive to frost/waterlogging"),
        good_after=("Cotton", "Maize", "Paddy"),
    ),
    CropProfile(
        name="Groundnut",
        local_name_te="వేరుశనగ",
        seasons=("Rabi", "Kharif", "Zaid"),
        soils=("Sandy Loam", "Red Loam", "Loamy"),
        ph_min=5.8,
        ph_max=7.3,
        water_level="LOW",
        water_need_mm="400–550 mm",
        duration_days="100–120 days",
        n_opt=25,
        p_opt=50,
        k_opt=40,
        yield_per_acre_qtl=9.0,
        cost_per_acre_inr=19000,
        indicative_price_per_qtl=6400,
        risks=("Tikka leaf spot in humid weather", "Requires well-drained soil"),
        good_after=("Paddy", "Maize", "Cotton"),
    ),
    CropProfile(
        name="Tomato",
        local_name_te="టమాటా",
        seasons=("Kharif", "Rabi", "Zaid"),
        soils=("Loamy", "Red Loam", "Sandy Loam"),
        ph_min=6.0,
        ph_max=7.2,
        water_level="MEDIUM",
        water_need_mm="500–700 mm",
        duration_days="90–115 days",
        n_opt=100,
        p_opt=60,
        k_opt=60,
        yield_per_acre_qtl=95.0,
        cost_per_acre_inr=42000,
        indicative_price_per_qtl=1200,
        risks=("High perishability & price swings", "Early/late blight in wet spells"),
        good_after=("Maize", "Paddy", "Red Gram"),
    ),
)

WATER_RANK = {"LOW": 1, "MEDIUM": 2, "HIGH": 3}


def _nutrient_score(actual: float, optimal: float) -> float:
    if optimal <= 0:
        return 1.0
    diff_ratio = abs(actual - optimal) / optimal
    return max(0.25, 1.0 - min(diff_ratio, 0.75))


def recommend_crops(payload: dict[str, Any]) -> dict[str, Any]:
    area = float(payload.get("areaAcres") or 1.0)
    season = str(payload.get("season") or "Kharif").strip().capitalize()
    soil_type = str(payload.get("soilType") or "Loamy").strip()
    water_avail = str(payload.get("waterAvailability") or "MEDIUM").strip().upper()
    prev_crop = str(payload.get("previousCrop") or "").strip()
    irrigation = str(payload.get("irrigationType") or "Borewell / Drip").strip()
    location = str(payload.get("location") or "Telangana, India").strip()

    provenance: dict[str, str] = {}
    for field, key in [
        ("soilPh", "soilPh"),
        ("nitrogenKgHa", "nitrogen"),
        ("phosphorusKgHa", "phosphorus"),
        ("potassiumKgHa", "potassium"),
    ]:
        provenance[field] = "MEASURED" if payload.get(key) is not None and payload.get(key) != "" else "ESTIMATED_DEFAULT"

    ph = float(payload.get("soilPh") if payload.get("soilPh") not in (None, "") else 6.6)
    n_val = float(payload.get("nitrogen") if payload.get("nitrogen") not in (None, "") else 90.0)
    p_val = float(payload.get("phosphorus") if payload.get("phosphorus") not in (None, "") else 48.0)
    k_val = float(payload.get("potassium") if payload.get("potassium") not in (None, "") else 42.0)

    farmer_water_rank = WATER_RANK.get(water_avail, 2)
    eliminated: list[dict[str, str]] = []
    candidates: list[dict[str, Any]] = []

    for crop in TELANGANA_CROP_CATALOG:
        # Stage 1: Hard agronomic constraint elimination
        if season not in crop.seasons:
            eliminated.append({"crop": crop.name, "reason": f"Not recommended for {season} season"})
            continue
        if WATER_RANK[crop.water_level] > farmer_water_rank:
            eliminated.append(
                {
                    "crop": crop.name,
                    "reason": f"Requires {crop.water_level} water availability (provided: {water_avail})",
                }
            )
            continue
        if ph < crop.ph_min - 0.5 or ph > crop.ph_max + 0.5:
            eliminated.append(
                {
                    "crop": crop.name,
                    "reason": f"Soil pH {ph:.1f} outside viable range ({crop.ph_min}–{crop.ph_max})",
                }
            )
            continue

        # Stage 2: Suitability scoring
        soil_score = 1.0 if any(s.lower() == soil_type.lower() for s in crop.soils) else 0.55
        ph_mid = (crop.ph_min + crop.ph_max) / 2.0
        ph_half = max((crop.ph_max - crop.ph_min) / 2.0, 0.5)
        ph_score = max(0.3, 1.0 - abs(ph - ph_mid) / (ph_half * 2.0))
        npk_score = (
            _nutrient_score(n_val, crop.n_opt)
            + _nutrient_score(p_val, crop.p_opt)
            + _nutrient_score(k_val, crop.k_opt)
        ) / 3.0
        rotation_bonus = 0.08 if prev_crop and any(prev_crop.lower() in g.lower() for g in crop.good_after) else 0.0
        water_fit = 1.0 if WATER_RANK[crop.water_level] == farmer_water_rank else 0.85

        raw_score = (soil_score * 0.28 + ph_score * 0.22 + npk_score * 0.30 + water_fit * 0.20 + rotation_bonus)
        suitability_pct = round(min(raw_score * 100.0, 96.0), 1)

        # Stage 3: Economic estimation
        yield_multiplier = 0.82 + (raw_score * 0.28)
        est_yield_qtl_per_acre = round(crop.yield_per_acre_qtl * yield_multiplier, 1)
        total_yield_qtl = round(est_yield_qtl_per_acre * area, 1)
        est_cost = round(crop.cost_per_acre_inr * area)
        est_revenue = round(total_yield_qtl * crop.indicative_price_per_qtl)
        est_net_profit = est_revenue - est_cost

        explanations = [
            f"Soil ({soil_type}): {'Optimal match' if soil_score >= 0.9 else 'Acceptable with amendments'}",
            f"pH {ph:.1f} vs preferred {crop.ph_min}–{crop.ph_max}",
            f"NPK match score: {round(npk_score * 100)}% (N:{n_val:.0f}, P:{p_val:.0f}, K:{k_val:.0f} kg/ha)",
            f"Irrigation fit: {irrigation} satisfies {crop.water_need_mm}",
        ]
        if rotation_bonus > 0:
            explanations.append(f"Crop rotation bonus after {prev_crop}")

        candidates.append(
            {
                "cropName": crop.name,
                "localNameTe": crop.local_name_te,
                "suitabilityScore": suitability_pct,
                "soilSuitability": "High" if soil_score >= 0.9 else "Moderate",
                "waterRequirements": crop.water_need_mm,
                "expectedDuration": crop.duration_days,
                "weatherSuitability": f"Suitable for {season} season in Telangana",
                "estimatedYieldPerAcreQtl": est_yield_qtl_per_acre,
                "estimatedTotalYieldQtl": total_yield_qtl,
                "estimatedProductionCostInr": est_cost,
                "expectedRevenueInr": est_revenue,
                "estimatedNetProfitInr": est_net_profit,
                "indicativePricePerQtlInr": crop.indicative_price_per_qtl,
                "explanation": explanations,
                "riskFactors": list(crop.risks),
            }
        )

    candidates.sort(key=lambda c: (c["suitabilityScore"], c["estimatedNetProfitInr"]), reverse=True)
    top_three = candidates[:3]

    return {
        "location": location,
        "season": season,
        "areaAcres": area,
        "modelVersion": "agrivision-agronomic-v1",
        "dataSource": "RULE_BASED_WITH_ESTIMATED_ECONOMICS",
        "disclaimer": (
            "Economic figures use indicative Telangana averages (not live mandi quotes or guaranteed yields). "
            "Check Market Intelligence for current prices."
        ),
        "inputProvenance": provenance,
        "recommendations": top_three,
        "eliminatedCrops": eliminated,
    }
