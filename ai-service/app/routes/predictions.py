"""Phase 5 prediction routes: disease risk & yield/profit estimation."""

from __future__ import annotations

from typing import Any

from fastapi import APIRouter

from app.services.predictions import estimate_yield_and_profit, predict_disease_risk

router = APIRouter(prefix="/ml", tags=["ml"])


@router.post("/disease/risk", summary="Weather-based crop disease risk estimate")
async def disease_risk(payload: dict[str, Any]) -> dict[str, Any]:
    return predict_disease_risk(payload)


@router.post("/yield-prediction", summary="Yield & itemized profit estimation")
async def yield_prediction(payload: dict[str, Any]) -> dict[str, Any]:
    return estimate_yield_and_profit(payload)
