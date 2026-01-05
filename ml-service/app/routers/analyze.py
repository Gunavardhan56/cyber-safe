"""
Analyze endpoint router
"""
from fastapi import APIRouter
from app.schemas.request import AnalyzeRequest
from app.schemas.response import AnalyzeResponse, ExtractedEntities
from app.services.classifier import classify_category
from app.services.extractor import extract_entities


router = APIRouter(tags=["analysis"])


@router.post("", response_model=AnalyzeResponse)
async def analyze_complaint(request: AnalyzeRequest) -> AnalyzeResponse:
    """
    Analyze complaint text to classify category and extract entities
    
    This endpoint:
    - Classifies cybercrime category using rule-based keyword matching
    - Extracts structured entities (amount, date, time, platform, etc.)
    - Returns confidence score based on matched indicators
    
    The service is stateless and deterministic - same input always produces same output.
    """
    try:
        text = request.text.strip()
        
        # Handle empty text
        if not text:
            return AnalyzeResponse(
                category="OTHER",
                extractedEntities=ExtractedEntities(
                    amount=None,
                    date=None,
                    time=None,
                    platform=None,
                    upiId=None,
                    url=None
                ),
                confidenceScore=0.1
            )
        
        # Extract entities first
        entities = extract_entities(text)
        
        # Check for amount and platform indicators for confidence calculation
        has_amount = entities["amount"] is not None
        has_platform = entities["platform"] is not None
        
        # Classify category
        category, confidence, matched_keywords = classify_category(
            text=text,
            has_amount=has_amount,
            has_platform=has_platform
        )
        
        # Build response
        return AnalyzeResponse(
            category=category,
            extractedEntities=ExtractedEntities(
                amount=entities["amount"],
                date=entities["date"],
                time=entities["time"],
                platform=entities["platform"],
                upiId=entities["upiId"],
                url=entities["url"]
            ),
            confidenceScore=round(confidence, 2)
        )
    
    except Exception as e:
        # Never crash - return safe fallback response
        return AnalyzeResponse(
            category="OTHER",
            extractedEntities=ExtractedEntities(
                amount=None,
                date=None,
                time=None,
                platform=None,
                upiId=None,
                url=None
            ),
            confidenceScore=0.1
        )

