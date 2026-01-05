"""
Confidence score calculation utilities
"""
from typing import List, Dict


def calculate_confidence(
    matched_keywords: List[str],
    category: str,
    has_amount: bool = False,
    has_platform: bool = False,
    has_financial_indicators: bool = False
) -> float:
    """
    Calculate confidence score based on matched indicators
    
    Rules:
    - Strong match (3+ keywords + financial indicators) → 0.75 - 0.95
    - Medium match (2 keywords or 1 keyword + indicators) → 0.45 - 0.74
    - Weak match (1 keyword) → 0.20 - 0.44
    - OTHER category → 0.10 - 0.20
    """
    if category == "OTHER":
        return 0.15  # Low confidence for OTHER
    
    keyword_count = len(matched_keywords)
    indicator_count = sum([
        has_amount,
        has_platform,
        has_financial_indicators
    ])
    
    total_indicators = keyword_count + indicator_count
    
    # Strong match: 3+ indicators
    if total_indicators >= 3:
        base_score = 0.75
        # Add bonus for multiple indicators
        bonus = min(0.20, (total_indicators - 3) * 0.05)
        return min(0.95, base_score + bonus)
    
    # Medium match: 2 indicators
    elif total_indicators == 2:
        base_score = 0.50
        # Add bonus for financial indicators
        if has_amount or has_financial_indicators:
            return 0.65
        return base_score
    
    # Weak match: 1 indicator
    elif total_indicators == 1:
        base_score = 0.30
        # Add bonus for financial indicators
        if has_amount or has_financial_indicators:
            return 0.40
        return base_score
    
    # Very weak: no strong indicators
    return 0.25


def get_category_keywords() -> Dict[str, List[str]]:
    """
    Return keyword mappings for each category
    """
    return {
        "FINANCIAL_FRAUD": [
            "upi", "bank", "card", "wallet", "money", "transfer", "payment",
            "fraud", "debited", "credited", "transaction", "account", "balance",
            "withdrawn", "stolen", "lost money", "financial", "rupee", "rs", "₹"
        ],
        "SCAM_CALL_SOCIAL_ENGINEERING": [
            "call", "phone", "scam", "impersonat", "fake", "pretend", "posing",
            "bank officer", "police", "government", "officer", "threaten",
            "urgent", "verify", "suspicious call", "unknown number", "missed call"
        ],
        "PHISHING_MALICIOUS_LINK": [
            "phishing", "link", "email", "clicked", "malicious", "suspicious",
            "otp", "sms", "verification", "login", "password", "reset",
            "website", "url", "http", "https", "popup", "redirected"
        ],
        "ATTEMPTED_FRAUD": [
            "attempt", "tried", "almost", "nearly", "failed", "unsuccessful",
            "no money", "but no", "didn't lose", "prevented", "stopped"
        ],
        "DATA_THEFT_BLACKMAIL": [
            "blackmail", "sextortion", "threat", "leak", "data theft",
            "personal data", "photos", "videos", "private", "exposed",
            "hacked", "breach", "stolen data", "compromised"
        ],
        "CYBER_HARASSMENT_IMPERSONATION": [
            "harass", "bully", "impersonat", "fake account", "stalking",
            "fake profile", "impersonation", "cyberbullying", "abuse",
            "threatening", "intimidation", "social media", "online"
        ]
    }

