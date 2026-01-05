"""
Response schemas for FastAPI endpoints
"""
from typing import Optional
from pydantic import BaseModel, Field


class ExtractedEntities(BaseModel):
    """Extracted entities from complaint text"""
    amount: Optional[float] = Field(None, description="Extracted monetary amount")
    date: Optional[str] = Field(None, description="Extracted date string")
    time: Optional[str] = Field(None, description="Extracted time string")
    platform: Optional[str] = Field(None, description="Extracted platform name")
    upiId: Optional[str] = Field(None, description="Extracted UPI ID")
    url: Optional[str] = Field(None, description="Extracted URL")


class AnalyzeResponse(BaseModel):
    """Response schema for /analyze endpoint"""
    category: str = Field(..., description="Detected cybercrime category")
    extractedEntities: ExtractedEntities = Field(..., description="Extracted structured entities")
    confidenceScore: float = Field(..., ge=0.0, le=1.0, description="Confidence score (0.0 to 1.0)")

    class Config:
        json_schema_extra = {
            "example": {
                "category": "FINANCIAL_FRAUD",
                "extractedEntities": {
                    "amount": 5000.0,
                    "date": "2024-01-15",
                    "time": "15:00",
                    "platform": "Paytm",
                    "upiId": None,
                    "url": None
                },
                "confidenceScore": 0.85
            }
        }

