"""
Sentinel-2 Satellite Crop Classification Pipeline (Telangana Pilot).

Workflow:
1. Acquire Sentinel-2 L2A surface reflectance via Microsoft Planetary Computer STAC
   (no commercial billing required) or Google Earth Engine.
2. Apply Scene Classification Layer (SCL) cloud & shadow masking.
3. Compute seasonal vegetation indices: NDVI, EVI, NDWI.
4. Extract multi-temporal statistics over ground-truth labelled field polygons.
5. Train & spatially validate Random Forest / XGBoost classifier.
6. Export classified polygons as GeoJSON with area (ha) and prediction confidence.

NOTE: This module documents the real geospatial workflow without fabricating
remote-sensing imagery or model accuracy metrics. Install optional GIS dependencies
(`pystac-client`, `planetary-computer`, `rasterio`, `geopandas`, `scikit-learn`)
and supply Telangana ground-truth polygons to execute live training.
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import Any


@dataclass
class SpectralIndices:
    ndvi: float
    evi: float
    ndwi: float


def compute_indices(red: float, nir: float, blue: float, green: float) -> SpectralIndices:
    """Compute NDVI, EVI, and NDWI from surface reflectance bands (0..1)."""
    eps = 1e-6
    ndvi = (nir - red) / (nir + red + eps)
    evi = 2.5 * (nir - red) / (nir + 6.0 * red - 7.5 * blue + 1.0 + eps)
    ndwi = (green - nir) / (green + nir + eps)
    return SpectralIndices(
        ndvi=round(ndvi, 4),
        evi=round(evi, 4),
        ndwi=round(ndwi, 4),
    )


def describe_pipeline_status() -> dict[str, Any]:
    return {
        "pilotRegion": "Telangana, India (Warangal, Nalgonda, Karimnagar, Khammam)",
        "imagerySource": "Sentinel-2 L2A (Microsoft Planetary Computer STAC or Google Earth Engine)",
        "indices": ["NDVI", "EVI", "NDWI"],
        "algorithms": ["Random Forest", "XGBoost"],
        "status": "PIPELINE_DEFINED_AWAITING_GROUND_TRUTH_LABELS",
    }
