# CyberSafe Bridge ML Service

A stateless, rule-based FastAPI microservice for cybercrime category classification and entity extraction.

## 🎯 Purpose

This service assists the Node.js backend by:
1. **Classifying** cybercrime categories from free-text complaint descriptions
2. **Extracting** structured entities (amount, date, time, platform, UPI ID, URL)

This service is **assistive only** - it provides suggestions to the backend, which makes all final decisions.

## 🔒 Design Principles

- **Stateless**: No data storage, no session management
- **Deterministic**: Same input always produces same output
- **Explainable**: Rule-based approach (no black-box models)
- **Safe**: Never crashes, always returns valid response
- **Lightweight**: No heavy ML libraries, no paid APIs, no LLMs

## 🚫 What This Service Does NOT Do

- ❌ Train or use machine learning models
- ❌ Use paid APIs (OpenAI, Gemini, etc.)
- ❌ Store or persist any data
- ❌ Make decisions (only provides suggestions)
- ❌ Validate bank data or verify claims
- ❌ Contact banks or authorities
- ❌ Guarantee outcomes

## 📋 API Contract

### Endpoint
```
POST /analyze
```

### Request
```json
{
  "text": "I lost ₹5000 through UPI fraud on Paytm yesterday at 3 PM"
}
```

### Response
```json
{
  "category": "FINANCIAL_FRAUD",
  "extractedEntities": {
    "amount": 5000.0,
    "date": "2024-01-15",
    "time": "15:00",
    "platform": "Paytm",
    "upiId": null,
    "url": null
  },
  "confidenceScore": 0.85
}
```

## 🏷️ Cybercrime Categories

The service classifies into one of these **7 fixed categories**:

1. `FINANCIAL_FRAUD` - UPI, bank, card, wallet frauds
2. `SCAM_CALL_SOCIAL_ENGINEERING` - Phone scams, impersonation calls
3. `PHISHING_MALICIOUS_LINK` - Phishing emails, malicious links
4. `ATTEMPTED_FRAUD` - Failed fraud attempts (no loss)
5. `DATA_THEFT_BLACKMAIL` - Data breaches, blackmail, sextortion
6. `CYBER_HARASSMENT_IMPERSONATION` - Harassment, fake profiles
7. `OTHER` - All other cybercrimes

## 🔍 Classification Approach

### Rule-Based Keyword Matching

The service uses **keyword matching** and **phrase detection** to classify categories:

- **Financial Fraud**: Keywords like "upi", "bank", "₹", "debited", "transaction"
- **Scam Calls**: Keywords like "call", "posing", "bank officer", "police"
- **Phishing**: Keywords like "clicked", "link", "OTP", "SMS", "verification"
- **Attempted Fraud**: Keywords like "attempt", "almost", "but no money"
- **Data Theft**: Keywords like "leaked", "blackmail", "threat", "data theft"
- **Harassment**: Keywords like "fake profile", "impersonation", "harassment"

### Confidence Scoring

Confidence scores (0.0 to 1.0) are calculated based on:
- **Number of matched keywords** (more = higher confidence)
- **Presence of financial indicators** (amount, platform mentions)
- **Strength of category indicators**

**Confidence ranges:**
- Strong match (3+ indicators) → 0.75 - 0.95
- Medium match (2 indicators) → 0.45 - 0.74
- Weak match (1 indicator) → 0.20 - 0.44
- OTHER category → 0.10 - 0.20

## 🔧 Entity Extraction

Entities are extracted using **regex patterns**:

### Amount
- Formats: `₹5000`, `Rs. 2000`, `INR 10000`
- Returns: `float` or `null`

### Date
- Formats: `DD/MM/YYYY`, `YYYY-MM-DD`, `15 January 2024`
- Relative: `yesterday`, `today`, `tomorrow`
- Returns: `YYYY-MM-DD` string or `null`

### Time
- Formats: `15:30`, `3 PM`, `10:00 AM`
- Relative: `morning`, `evening`, `night`, `noon`
- Returns: `HH:MM` string or `null`

### Platform
- Detects: UPI, Paytm, PhonePe, WhatsApp, Telegram, Email, Phone Call, etc.
- Returns: Normalized platform name or `null`

### UPI ID
- Format: `user@bank` or `name@upi`
- Returns: UPI ID string or `null`

### URL
- Format: `http://...` or `https://...`
- Returns: URL string or `null`

## 🛠️ Setup & Installation

### Prerequisites
- Python 3.10 or higher
- pip

### Installation

1. **Navigate to service directory:**
```bash
cd ml-service
```

2. **Create virtual environment (recommended):**
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. **Install dependencies:**
```bash
pip install -r requirements.txt
```

4. **Run the service:**
```bash
uvicorn app.main:app --reload --port 8000
```

The service will be available at:
- API: `http://localhost:8000`
- Docs: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

## 🔌 Integration with Node.js Backend

The Node.js backend calls this service via HTTP POST:

```javascript
// Backend expects this endpoint
POST http://localhost:8000/analyze

// Backend handles fallback if service unavailable
// See: backend/src/services/mlService.js
```

### Environment Variables (Backend)

```env
ML_SERVICE_URL=http://localhost:8000
ML_SERVICE_ENABLED=true
```

If the service is unavailable, the backend automatically falls back to its own rule-based analysis.

## 📁 Project Structure

```
ml-service/
├── app/
│   ├── main.py                 # FastAPI app entry point
│   ├── routers/
│   │   └── analyze.py          # /analyze endpoint
│   ├── services/
│   │   ├── classifier.py       # Category classification logic
│   │   └── extractor.py        # Entity extraction logic
│   ├── utils/
│   │   ├── regex_patterns.py   # Regex patterns for extraction
│   │   └── confidence.py       # Confidence score calculation
│   └── schemas/
│       ├── request.py          # Pydantic request schemas
│       └── response.py         # Pydantic response schemas
├── requirements.txt            # Python dependencies
└── README.md                   # This file
```

## 🧪 Testing

### Manual Testing

Use the interactive API docs at `http://localhost:8000/docs` or test with curl:

```bash
curl -X POST "http://localhost:8000/analyze" \
  -H "Content-Type: application/json" \
  -d '{"text": "I lost ₹5000 through UPI fraud on Paytm yesterday at 3 PM"}'
```

### Example Test Cases

**Financial Fraud:**
```json
{
  "text": "Someone debited ₹10000 from my account via UPI transaction"
}
```
Expected: `FINANCIAL_FRAUD`, amount: 10000.0

**Scam Call:**
```json
{
  "text": "Received a call from someone posing as bank officer asking for OTP"
}
```
Expected: `SCAM_CALL_SOCIAL_ENGINEERING`

**Phishing:**
```json
{
  "text": "Clicked on a suspicious link in email and entered my password"
}
```
Expected: `PHISHING_MALICIOUS_LINK`

## ⚠️ Error Handling

The service **never crashes**. If any error occurs:
- Returns category: `OTHER`
- Returns confidence: `0.1`
- Returns all entities as `null`

This ensures the Node.js backend always receives a valid response.

## 🔐 Security & Ethics

- **No authentication**: Service is internal, behind backend
- **No data storage**: Stateless, no logs with sensitive data
- **No guarantees**: Service provides suggestions only
- **Explainable**: Rule-based approach is transparent

## 📝 Why Rule-Based?

This service uses **rule-based classification** instead of ML models because:

1. **Explainability**: Every classification can be traced to specific keywords
2. **Determinism**: Same input always produces same output
3. **No training data needed**: Works immediately without datasets
4. **Fast**: No model loading or inference overhead
5. **Ethical**: Transparent logic, no black-box decisions
6. **Hackathon-friendly**: No ML infrastructure required

The backend can enhance this with ML later if needed, but the rule-based approach is sufficient for the prototype.

## 🚀 Deployment

### Local Development
```bash
uvicorn app.main:app --reload --port 8000
```

### Production
```bash
uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 4
```

### Docker (Optional)
```dockerfile
FROM python:3.10-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY app/ ./app/
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

## 📄 License

ISC (same as main project)

---

**⚠️ Disclaimer:** This is an assistive service only. It does NOT make decisions, guarantee outcomes, or replace backend validation logic.

