"""Crop recommendation routes."""

from __future__ import annotations

from typing import Any

from fastapi import APIRouter

from app.services.crop_recommender import recommend_crops

router = APIRouter(prefix="/ml", tags=["ml"])


@router.post("/crop-recommendation", summary="Multi-stage agronomic crop recommendation")
async def crop_recommendation(payload: dict[str, Any]) -> dict[str, Any]:
    return recommend_crops(payload)
