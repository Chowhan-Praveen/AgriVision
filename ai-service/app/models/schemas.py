"""Request and response schemas for the AI prediction API."""

from __future__ import annotations

from pydantic import BaseModel, Field


class PredictionResponse(BaseModel):
    """Structured disease detection result for a plant leaf image."""

    crop: str = Field(..., description="Detected or inferred crop type")
    disease: str = Field(..., description="Predicted disease or healthy status")
    confidence: float = Field(
        ...,
        ge=0.0,
        le=1.0,
        description="Model confidence score between 0 and 1",
    )
    description: str = Field(..., description="Human-readable explanation of the finding")
    treatment: list[str] = Field(
        default_factory=list,
        description="Recommended treatment steps",
    )
    prevention: list[str] = Field(
        default_factory=list,
        description="Prevention practices to reduce recurrence",
    )
    recommendations: list[str] = Field(
        default_factory=list,
        description="Additional agronomic recommendations",
    )

    model_config = {
        "json_schema_extra": {
            "example": {
                "crop": "Tomato",
                "disease": "Early Blight",
                "confidence": 0.87,
                "description": (
                    "Early blight is a fungal disease caused by Alternaria solani, "
                    "appearing as concentric brown lesions on older leaves."
                ),
                "treatment": [
                    "Remove and destroy infected leaves",
                    "Apply a copper-based or chlorothalonil fungicide",
                ],
                "prevention": [
                    "Rotate crops every 2–3 years",
                    "Avoid overhead irrigation",
                ],
                "recommendations": [
                    "Monitor lower canopy weekly",
                    "Improve air circulation between plants",
                ],
            }
        }
    }
