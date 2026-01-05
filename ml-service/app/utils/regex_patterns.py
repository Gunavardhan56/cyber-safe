"""
Regex patterns for entity extraction
"""
import re
from typing import Optional
from datetime import datetime, timedelta


# Amount patterns
AMOUNT_PATTERNS = [
    re.compile(r'₹\s*(\d+(?:,\d+)*(?:\.\d+)?)', re.IGNORECASE),
    re.compile(r'Rs\.?\s*(\d+(?:,\d+)*(?:\.\d+)?)', re.IGNORECASE),
    re.compile(r'INR\s*(\d+(?:,\d+)*(?:\.\d+)?)', re.IGNORECASE),
    re.compile(r'(\d+(?:,\d+)*(?:\.\d+)?)\s*(?:rupees?|rs)', re.IGNORECASE),
    # Pattern for "lost 7000", "paid 5000", "transferred 10000", etc.
    re.compile(r'(?:lost|paid|transferred|sent|gave|stolen|debited|credited|withdrawn)\s+(\d+(?:,\d+)*(?:\.\d+)?)', re.IGNORECASE),
    # Pattern for numbers followed by "through", "via", "on" (common in fraud descriptions)
    re.compile(r'(\d+(?:,\d+)*(?:\.\d+)?)\s+(?:through|via|on|to)', re.IGNORECASE),
]

# Date patterns
DATE_PATTERNS = [
    re.compile(r'(\d{1,2})[-\/](\d{1,2})[-\/](\d{2,4})'),  # DD/MM/YYYY or DD-MM-YYYY
    re.compile(r'(\d{4})[-\/](\d{1,2})[-\/](\d{1,2})'),  # YYYY-MM-DD or YYYY/MM/DD
    re.compile(r'(\d{1,2})\s+(january|february|march|april|may|june|july|august|september|october|november|december)\s+(\d{2,4})', re.IGNORECASE),
]

# Time patterns
TIME_PATTERNS = [
    re.compile(r'(\d{1,2}):(\d{2})\s*(am|pm)?', re.IGNORECASE),  # HH:MM or HH:MM AM/PM
    re.compile(r'(\d{1,2})\s*(am|pm)', re.IGNORECASE),  # 3 PM, 10 AM
]

# Relative time keywords
RELATIVE_TIME_KEYWORDS = {
    'yesterday': -1,
    'today': 0,
    'tomorrow': 1,
}

# Time of day keywords
TIME_OF_DAY_KEYWORDS = {
    'morning': '09:00',
    'afternoon': '14:00',
    'evening': '18:00',
    'night': '21:00',
    'midnight': '00:00',
    'noon': '12:00',
}

# Platform keywords (order matters - more specific first)
PLATFORM_KEYWORDS = [
    'phonepay',  # Match before 'phonepe' since it's a common misspelling
    'phonepe', 'paytm', 'gpay', 'google pay', 'whatsapp', 'telegram',
    'instagram', 'facebook', 'email', 'phone call', 'sms', 'website', 'bank',
    'credit card', 'debit card', 'net banking', 'wallet', 'upi'
]

# UPI ID pattern
UPI_PATTERN = re.compile(r'([\w.-]+@[\w]+)', re.IGNORECASE)

# URL pattern
URL_PATTERN = re.compile(r'(https?://[^\s]+)', re.IGNORECASE)


def extract_amount(text: str) -> Optional[float]:
    """Extract monetary amount from text"""
    for pattern in AMOUNT_PATTERNS:
        match = pattern.search(text)
        if match:
            try:
                amount_str = match.group(1).replace(',', '')
                return float(amount_str)
            except (ValueError, AttributeError):
                continue
    return None


def extract_date(text: str) -> Optional[str]:
    """Extract date from text"""
    text_lower = text.lower()
    
    # Check for relative time keywords first
    for keyword, days_offset in RELATIVE_TIME_KEYWORDS.items():
        if keyword in text_lower:
            try:
                date_obj = datetime.now() + timedelta(days=days_offset)
                return date_obj.strftime('%Y-%m-%d')
            except Exception:
                continue
    
    # Try regex patterns
    for pattern in DATE_PATTERNS:
        match = pattern.search(text)
        if match:
            try:
                groups = match.groups()
                if len(groups) == 3:
                    part1, part2, part3 = groups[0], groups[1], groups[2]
                    
                    # Handle YYYY-MM-DD format
                    if len(part1) == 4 and part1.isdigit():
                        year, month, day = part1, part2, part3
                    # Handle month name format (e.g., "15 January 2024")
                    elif not part2.isdigit():
                        day, month_name, year = part1, part2, part3
                        month_map = {
                            'january': '01', 'february': '02', 'march': '03',
                            'april': '04', 'may': '05', 'june': '06',
                            'july': '07', 'august': '08', 'september': '09',
                            'october': '10', 'november': '11', 'december': '12'
                        }
                        month = month_map.get(month_name.lower(), '01')
                    # Handle DD/MM/YYYY or MM/DD/YYYY (assume DD/MM/YYYY)
                    else:
                        day, month, year = part1, part2, part3
                        # If first part > 12, definitely DD/MM/YYYY
                        if int(part1) > 12:
                            day, month = part1, part2
                        # Otherwise assume DD/MM/YYYY (common in India)
                        else:
                            day, month = part1, part2
                    
                    # Normalize year
                    if len(year) == 2:
                        year = '20' + year
                    
                    # Normalize month
                    if not month.isdigit():
                        month_map = {
                            'january': '01', 'february': '02', 'march': '03',
                            'april': '04', 'may': '05', 'june': '06',
                            'july': '07', 'august': '08', 'september': '09',
                            'october': '10', 'november': '11', 'december': '12'
                        }
                        month = month_map.get(month.lower(), '01')
                    
                    # Validate and format
                    day_int = int(day)
                    month_int = int(month)
                    year_int = int(year)
                    
                    # Basic validation
                    if 1 <= month_int <= 12 and 1 <= day_int <= 31 and 2000 <= year_int <= 2100:
                        return f"{year_int}-{month:02d}-{day_int:02d}"
            except (ValueError, AttributeError, IndexError, TypeError):
                continue
    
    return None


def extract_time(text: str) -> Optional[str]:
    """Extract time from text"""
    text_lower = text.lower()
    
    # Check for time of day keywords first
    for keyword, time_str in TIME_OF_DAY_KEYWORDS.items():
        if keyword in text_lower:
            return time_str
    
    # Try regex patterns
    for pattern in TIME_PATTERNS:
        match = pattern.search(text)
        if match:
            try:
                groups = match.groups()
                hour = int(groups[0])
                minute = int(groups[1]) if len(groups) > 1 and groups[1] else 0
                am_pm = groups[-1].lower() if groups[-1] else None
                
                # Handle AM/PM
                if am_pm == 'pm' and hour != 12:
                    hour += 12
                elif am_pm == 'am' and hour == 12:
                    hour = 0
                
                return f"{hour:02d}:{minute:02d}"
            except (ValueError, AttributeError, IndexError):
                continue
    
    return None


def extract_platform(text: str) -> Optional[str]:
    """Extract platform name from text"""
    text_lower = text.lower()
    
    for platform in PLATFORM_KEYWORDS:
        if platform in text_lower:
            # Normalize platform names
            platform_map = {
                'phonepay': 'PhonePe',  # Common misspelling
                'phonepe': 'PhonePe',
                'paytm': 'Paytm',
                'gpay': 'Google Pay',
                'google pay': 'Google Pay',
                'whatsapp': 'WhatsApp',
                'telegram': 'Telegram',
                'instagram': 'Instagram',
                'facebook': 'Facebook',
                'email': 'Email',
                'phone call': 'Phone Call',
                'sms': 'SMS',
                'website': 'Website',
                'bank': 'Bank',
                'credit card': 'Credit Card',
                'debit card': 'Debit Card',
                'net banking': 'Net Banking',
                'wallet': 'Wallet',
                'upi': 'UPI'  # Keep UPI as fallback but prioritize specific platforms
            }
            return platform_map.get(platform, platform.title())
    
    return None


def extract_upi_id(text: str) -> Optional[str]:
    """Extract UPI ID from text"""
    match = UPI_PATTERN.search(text)
    if match:
        return match.group(1)
    return None


def extract_url(text: str) -> Optional[str]:
    """Extract URL from text"""
    match = URL_PATTERN.search(text)
    if match:
        return match.group(1)
    return None

