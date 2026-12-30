"""
AgriVision AI Service — FastAPI entrypoint.

Run (from ai-service/):
    uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
"""

from __future__ import annotations

import logging
import os
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routes.assistant import router as assistant_router
from app.routes.crop_recommendation import router as crop_rec_router
from app.routes.predict import router as predict_router
from app.routes.predictions import router as predictions_router
from app.services.predictor import get_predictor

logging.basicConfig(
    level=os.getenv("LOG_LEVEL", "INFO").upper(),
    format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
)
logger = logging.getLogger("agrivision.ai")


@asynccontextmanager
async def lifespan(_app: FastAPI):
    """Warm up the predictor singleton on startup."""
    logger.info("Starting AgriVision AI Service")
    get_predictor()
    yield
    logger.info("Shutting down AgriVision AI Service")


app = FastAPI(
    title="AgriVision AI Service",
    description=(
        "AI/ML, GIS crop mapping, yield prediction, disease detection, and "
        "RAG assistant microservice for AgriVision AI."
    ),
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:8080",
        "http://localhost:5173",
        "http://127.0.0.1:8080",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(predict_router)
app.include_router(crop_rec_router)
app.include_router(predictions_router)
app.include_router(assistant_router)


@app.get("/health", tags=["health"])
async def health() -> dict[str, str]:
    """Liveness probe for load balancers and local checks."""
    return {"status": "ok", "service": "AgriVision AI Service", "version": "1.0.0"}
