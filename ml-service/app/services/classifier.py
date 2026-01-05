"""
Rule-based cybercrime category classifier
"""
from typing import Dict, List, Tuple
from app.utils.confidence import calculate_confidence, get_category_keywords


def classify_category(text: str, has_amount: bool = False, has_platform: bool = False) -> Tuple[str, float, List[str]]:
    """
    Classify cybercrime category from text using rule-based keyword matching
    
    Returns:
        Tuple of (category, confidence_score, matched_keywords)
    """
    if not text or not text.strip():
        return ("OTHER", 0.1, [])
    
    text_lower = text.lower()
    category_keywords = get_category_keywords()
    
    # Score each category based on keyword matches
    category_scores: Dict[str, Tuple[int, List[str]]] = {}
    
    for category, keywords in category_keywords.items():
        matched = []
        for keyword in keywords:
            if keyword in text_lower:
                matched.append(keyword)
        
        if matched:
            category_scores[category] = (len(matched), matched)
    
    # If no matches, return OTHER
    if not category_scores:
        return ("OTHER", 0.15, [])
    
    # Find category with highest score
    best_category = max(category_scores.items(), key=lambda x: x[1][0])
    category_name = best_category[0]
    matched_keywords = best_category[1][1]
    
    # Check for financial indicators
    financial_indicators = any([
        "₹" in text or "rs" in text_lower or "rupee" in text_lower,
        "money" in text_lower,
        "amount" in text_lower,
        "transaction" in text_lower
    ])
    
    # Calculate confidence
    confidence = calculate_confidence(
        matched_keywords=matched_keywords,
        category=category_name,
        has_amount=has_amount,
        has_platform=has_platform,
        has_financial_indicators=financial_indicators
    )
    
    return (category_name, confidence, matched_keywords)

