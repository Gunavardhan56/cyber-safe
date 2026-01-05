"""
Entity extraction service using regex patterns
"""
from typing import Dict, Optional
from app.utils.regex_patterns import (
    extract_amount,
    extract_date,
    extract_time,
    extract_platform,
    extract_upi_id,
    extract_url
)


def extract_entities(text: str) -> Dict[str, Optional[str | float]]:
    """
    Extract all entities from complaint text
    
    Returns:
        Dictionary with extracted entities (null if not found)
    """
    if not text or not text.strip():
        return {
            "amount": None,
            "date": None,
            "time": None,
            "platform": None,
            "upiId": None,
            "url": None
        }
    
    # Extract all entities
    amount = extract_amount(text)
    date = extract_date(text)
    time = extract_time(text)
    platform = extract_platform(text)
    upi_id = extract_upi_id(text)
    url = extract_url(text)
    
    return {
        "amount": amount,
        "date": date,
        "time": time,
        "platform": platform,
        "upiId": upi_id,
        "url": url
    }

