"""AI Agricultural Assistant routes."""

from __future__ import annotations

from typing import Any

from fastapi import APIRouter

from app.services.assistant import chat_assistant

router = APIRouter(prefix="/assistant", tags=["assistant"])


@router.post("/chat", summary="Context-aware RAG agricultural assistant (EN/TE)")
async def assistant_chat(payload: dict[str, Any]) -> dict[str, Any]:
    return chat_assistant(payload)
