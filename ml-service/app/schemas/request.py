"""
Request schemas for FastAPI endpoints
"""
from pydantic import BaseModel, Field


class AnalyzeRequest(BaseModel):
    """Request schema for /analyze endpoint"""
    text: str = Field(..., description="User complaint description text", min_length=1)

    class Config:
        json_schema_extra = {
            "example": {
                "text": "I lost ₹5000 through UPI fraud on Paytm yesterday at 3 PM"
            }
        }

