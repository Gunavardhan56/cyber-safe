# CyberSafe Bridge - Backend API

Backend API for CyberSafe Bridge, a citizen-first cybercrime reporting platform focused on panic-aware user experience.

## 🎯 Overview

This backend provides:
- **Structured complaint intake** with ML-powered category detection
- **Data validation** and lifecycle enforcement
- **Role-based access control** (USER, ADMIN, SUPPORT)
- **Status tracking** with strict lifecycle rules
- **Support messaging system** with ethical constraints
- **FastAPI integration** for ML/NLP tasks (with mock fallback)

## 🛠️ Tech Stack

- **Node.js** + **Express.js**
- **MongoDB Atlas** (Mongoose ODM)
- **JWT** for authentication
- **FastAPI** integration (separate service)
- **REST APIs**

## 📋 Prerequisites

- Node.js (v18 or higher)
- MongoDB Atlas account (or local MongoDB)
- npm or yarn

## 🚀 Setup & Installation

### 1. Clone and Install

```bash
cd backend
npm install
```

### 2. Environment Configuration

Create a `.env` file in the root directory:

```env
# Server Configuration
PORT=3000
NODE_ENV=development

# MongoDB Atlas Connection
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/cybersafe?retryWrites=true&w=majority

# JWT Secret
JWT_SECRET=your-super-secret-jwt-key-change-in-production

# FastAPI ML Service
ML_SERVICE_URL=http://localhost:8000
ML_SERVICE_ENABLED=true

# OTP Configuration
OTP_EXPIRY_MINUTES=10
OTP_MOCK_MODE=true
```

### 3. Seed Database

Create ADMIN and SUPPORT users:

```bash
npm run seed
```

This creates:
- **ADMIN**: `+919876543210`
- **SUPPORT**: `+919876543211`, `+919876543212`

### 4. Start Server

**Development mode:**
```bash
npm run dev
```

**Production mode:**
```bash
npm start
```

Server runs on `http://localhost:3000`

## 📚 API Endpoints

### Authentication

#### `POST /auth/send-otp`
Send OTP to phone number.

**Request:**
```json
{
  "phoneNumber": "+919876543210"
}
```

**Response:**
```json
{
  "success": true,
  "message": "OTP sent (mock mode: use 123456)",
  "expiresIn": 10
}
```

#### `POST /auth/verify-otp`
Verify OTP and get JWT token.

**Request:**
```json
{
  "phoneNumber": "+919876543210",
  "otp": "123456"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Authentication successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "...",
      "phoneNumber": "+919876543210",
      "role": "USER"
    }
  }
}
```

### User APIs (Requires Authentication)

#### `POST /complaints`
Create a new complaint.

**Headers:** `Authorization: Bearer <token>`

**Request:**
```json
{
  "originalText": "I lost ₹5000 through UPI fraud on Paytm yesterday",
  "formData": {
    "amount": 5000,
    "platform": "Paytm"
  }
}
```

**Response:**
```json
{
  "success": true,
  "message": "Complaint submitted successfully",
  "data": {
    "complaintId": "CSB-ABC123-XYZ",
    "id": "...",
    "category": "Financial Fraud",
    "status": "SUBMITTED",
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
}
```

#### `GET /complaints`
Get user's complaints.

**Query params:** `?status=SUBMITTED&category=Financial Fraud`

#### `GET /complaints/:id`
Get complaint details.

#### `GET /complaints/:id/status`
Get complaint status and history.

### Admin APIs (Requires ADMIN role)

#### `GET /admin/complaints`
Get all complaints.

**Query params:** `?status=UNDER_REVIEW&category=Financial Fraud&isEscalated=true`

#### `PATCH /admin/complaints/:id/status`
Update complaint status.

**Request:**
```json
{
  "status": "UNDER_REVIEW",
  "message": "Custom status message (optional)"
}
```

#### `POST /admin/complaints/:id/request-correction`
Request correction from user.

**Request:**
```json
{
  "message": "Please provide transaction ID"
}
```

#### `GET /admin/complaints/:id/allowed-statuses`
Get allowed next statuses for a complaint.

### Support APIs (Requires SUPPORT role)

#### `GET /support/complaints/:id/messages`
Get support messages for a complaint.

#### `POST /support/complaints/:id/messages`
Send a support message.

**Request:**
```json
{
  "messageText": "We understand your concern. Please stay calm."
}
```

**Note:** Support messages are validated to prevent promises or authority impersonation.

## 🔐 Authentication

All endpoints except `/auth/*` and `/health` require authentication.

Include JWT token in headers:
```
Authorization: Bearer <token>
```

## 📊 Complaint Status Lifecycle

Strict lifecycle enforcement:

```
SUBMITTED
  ↓
UNDER_REVIEW
  ↓
CORRECTION_REQUIRED (optional)
  ↓
IN_PROGRESS
  ↓
ESCALATED (optional)
  ↓
CLOSED (terminal)
```

Invalid transitions are rejected.

## 🤖 ML Service Integration

The backend calls FastAPI service at `/analyze` endpoint:

**Request:**
```json
{
  "text": "User complaint text"
}
```

**Response:**
```json
{
  "category": "Financial Fraud",
  "extractedEntities": {
    "amount": 5000,
    "date": "2024-01-01",
    "platform": "Paytm"
  },
  "confidenceScore": 0.85
}
```

If ML service is unavailable, the backend falls back to mock/rule-based analysis.

## ✅ Validation Rules

- **Phone**: International format (`+919876543210`)
- **UPI ID**: Format `user@bank`
- **IFSC**: Format `AAAA0XXXXXX`
- **Email**: Standard email format
- **URL**: Valid HTTP/HTTPS URL
- **Amount**: Must be > 0
- **Date**: Cannot be in future

## 🛡️ Security & Ethics

- **No impersonation** of authorities
- **No recovery guarantees** in support messages
- **Rate limiting** on OTP endpoints
- **Role-based access control** enforced
- **Input validation** on all endpoints
- **Error handling** centralized

## 📁 Project Structure

```
backend/
├── src/
│   ├── models/          # Mongoose models
│   ├── controllers/     # Request handlers
│   ├── services/        # Business logic
│   ├── routes/          # API routes
│   ├── middleware/      # Auth, error handling, rate limiting
│   ├── utils/           # Validators, lifecycle rules
│   └── config/          # Configuration
├── scripts/
│   └── seed.js          # Database seeding
├── server.js            # Entry point
├── package.json
└── README.md
```

## 🧪 Testing

### Manual Testing Flow

1. **Create User:**
   ```bash
   POST /auth/send-otp
   POST /auth/verify-otp (use OTP: 123456 in mock mode)
   ```

2. **Create Complaint:**
   ```bash
   POST /complaints
   ```

3. **Login as Admin:**
   ```bash
   POST /auth/verify-otp (phone: +919876543210)
   ```

4. **Update Status:**
   ```bash
   PATCH /admin/complaints/:id/status
   ```

5. **Login as Support:**
   ```bash
   POST /auth/verify-otp (phone: +919876543211)
   ```

6. **Send Support Message:**
   ```bash
   POST /support/complaints/:id/messages
   ```

## 🚢 Deployment

### Render / Vercel

1. Set environment variables in dashboard
2. Ensure MongoDB Atlas allows your IP
3. Deploy via Git integration

### Environment Variables for Production

- Set `NODE_ENV=production`
- Set `OTP_MOCK_MODE=false` (use real OTP service)
- Use strong `JWT_SECRET`
- Configure `ML_SERVICE_URL` if using external service

## 📝 Notes

- **Mock OTP**: In development, use `123456` for any phone number
- **ML Fallback**: Backend works without FastAPI service (uses rule-based analysis)
- **Status History**: All status changes are logged automatically
- **Support Constraints**: Support messages are validated to prevent promises

## 🤝 Contributing

This is a hackathon prototype. Focus on:
- Clean code structure
- Correct lifecycle enforcement
- Ethical constraints
- User experience

## 📄 License

ISC

---

**⚠️ Disclaimer:** This is a prototype system. It does NOT replace official government systems, does NOT act as police or banks, and does NOT guarantee money recovery.

