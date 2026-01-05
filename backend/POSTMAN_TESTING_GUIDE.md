# CyberSafe Bridge - Postman Testing Guide

Complete step-by-step testing guide for all API endpoints.

---

## 📋 Table of Contents

1. [Setup & Configuration](#setup--configuration)
2. [Authentication Flow](#authentication-flow)
3. [User Complaint Operations](#user-complaint-operations)
4. [Admin Operations](#admin-operations)
5. [Support Operations](#support-operations)
6. [Error Scenarios](#error-scenarios)
7. [Test Data Examples](#test-data-examples)

---

## 🔧 Setup & Configuration

### Prerequisites
- Backend server running on `http://localhost:3000`
- MongoDB Atlas connected
- Seed script run (`npm run seed`)

### Postman Environment Variables

Create a new environment in Postman with these variables:

| Variable | Initial Value | Current Value |
|----------|---------------|---------------|
| `base_url` | `http://localhost:3000` | `http://localhost:3000` |
| `user_token` | (empty) | (auto-filled) |
| `admin_token` | (empty) | (auto-filled) |
| `support_token` | (empty) | (auto-filled) |
| `user_phone` | `+919876543213` | `+919876543213` |
| `admin_phone` | `+919876543210` | `+919876543210` |
| `support_phone` | `+919876543211` | `+919876543211` |
| `complaint_id` | (empty) | (auto-filled) |
| `complaint_mongodb_id` | (empty) | (auto-filled) |

### Base URL
All requests use: `{{base_url}}`

---

## 🔐 Authentication Flow

### 1. Send OTP (User)

**Request:**
```
POST {{base_url}}/auth/send-otp
Content-Type: application/json

{
  "phoneNumber": "{{user_phone}}"
}
```

**Expected Response (200 OK):**
```json
{
  "success": true,
  "message": "OTP sent (mock mode: use 123456)",
  "expiresIn": 10
}
```

**Notes:**
- In mock mode, OTP is always `123456`
- Rate limited: 5 requests per 15 minutes
- OTP expires in 10 minutes

---

### 2. Verify OTP (User)

**Request:**
```
POST {{base_url}}/auth/verify-otp
Content-Type: application/json

{
  "phoneNumber": "{{user_phone}}",
  "otp": "123456"
}
```

**Expected Response (200 OK):**
```json
{
  "success": true,
  "message": "Authentication successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "65a1b2c3d4e5f6g7h8i9j0k1",
      "phoneNumber": "+919876543213",
      "role": "USER"
    }
  }
}
```

**Postman Test Script (to save token):**
```javascript
if (pm.response.code === 200) {
    const jsonData = pm.response.json();
    pm.environment.set("user_token", jsonData.data.token);
    console.log("User token saved:", jsonData.data.token);
}
```

---

### 3. Send OTP (Admin)

**Request:**
```
POST {{base_url}}/auth/send-otp
Content-Type: application/json

{
  "phoneNumber": "{{admin_phone}}"
}
```

**Expected Response (200 OK):**
```json
{
  "success": true,
  "message": "OTP sent (mock mode: use 123456)",
  "expiresIn": 10
}
```

---

### 4. Verify OTP (Admin)

**Request:**
```
POST {{base_url}}/auth/verify-otp
Content-Type: application/json

{
  "phoneNumber": "{{admin_phone}}",
  "otp": "123456"
}
```

**Expected Response (200 OK):**
```json
{
  "success": true,
  "message": "Authentication successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "65a1b2c3d4e5f6g7h8i9j0k2",
      "phoneNumber": "+919876543210",
      "role": "ADMIN"
    }
  }
}
```

**Postman Test Script:**
```javascript
if (pm.response.code === 200) {
    const jsonData = pm.response.json();
    pm.environment.set("admin_token", jsonData.data.token);
    console.log("Admin token saved:", jsonData.data.token);
}
```

---

### 5. Send OTP (Support)

**Request:**
```
POST {{base_url}}/auth/send-otp
Content-Type: application/json

{
  "phoneNumber": "{{support_phone}}"
}
```

---

### 6. Verify OTP (Support)

**Request:**
```
POST {{base_url}}/auth/verify-otp
Content-Type: application/json

{
  "phoneNumber": "{{support_phone}}",
  "otp": "123456"
}
```

**Postman Test Script:**
```javascript
if (pm.response.code === 200) {
    const jsonData = pm.response.json();
    pm.environment.set("support_token", jsonData.data.token);
    console.log("Support token saved:", jsonData.data.token);
}
```

---

## 📝 User Complaint Operations

### 7. Create Complaint

**Request:**
```
POST {{base_url}}/complaints
Authorization: Bearer {{user_token}}
Content-Type: application/json

{
  "originalText": "I lost ₹5000 through UPI fraud on Paytm yesterday. The transaction ID is T123456789. The fraudster's UPI ID was fraudster@paytm.",
  "formData": {
    "amount": 5000,
    "platform": "Paytm",
    "transactionId": "T123456789"
  }
}
```

**Expected Response (201 Created):**
```json
{
  "success": true,
  "message": "Complaint submitted successfully",
  "data": {
    "complaintId": "CSB-20260103-A7F9",
    "id": "65a1b2c3d4e5f6g7h8i9j0k3",
    "category": "Financial Fraud",
    "status": "SUBMITTED",
    "createdAt": "2024-01-03T10:30:00.000Z"
  },
  "meta": {
    "disclaimer": "This platform is an assistive reporting system and does not guarantee recovery or legal outcomes."
  }
}
```

**Postman Test Script:**
```javascript
if (pm.response.code === 201) {
    const jsonData = pm.response.json();
    pm.environment.set("complaint_id", jsonData.data.complaintId);
    pm.environment.set("complaint_mongodb_id", jsonData.data.id);
    console.log("Complaint created:", jsonData.data.complaintId);
}
```

**Test Cases:**
- ✅ Valid complaint with text and form data
- ✅ Complaint with only text (ML extracts entities)
- ❌ Empty originalText → 400 error
- ❌ Invalid amount (negative) → 400 error
- ❌ Invalid UPI format → 400 error

---

### 8. Get User's Complaints

**Request:**
```
GET {{base_url}}/complaints
Authorization: Bearer {{user_token}}
```

**Query Parameters (Optional):**
- `status=SUBMITTED` - Filter by status
- `category=Financial Fraud` - Filter by category

**Example with Filters:**
```
GET {{base_url}}/complaints?status=SUBMITTED&category=Financial Fraud
Authorization: Bearer {{user_token}}
```

**Expected Response (200 OK):**
```json
{
  "success": true,
  "count": 2,
  "data": [
    {
      "_id": "65a1b2c3d4e5f6g7h8i9j0k3",
      "complaintId": "CSB-20260103-A7F9",
      "userId": "65a1b2c3d4e5f6g7h8i9j0k1",
      "category": "Financial Fraud",
      "status": "SUBMITTED",
      "originalText": "I lost ₹5000 through UPI fraud...",
      "extractedData": {
        "amount": 5000,
        "platform": "Paytm",
        "upiId": "fraudster@paytm"
      },
      "formData": {
        "amount": 5000,
        "platform": "Paytm",
        "transactionId": "T123456789"
      },
      "isEscalated": false,
      "createdAt": "2024-01-03T10:30:00.000Z",
      "updatedAt": "2024-01-03T10:30:00.000Z"
    }
  ]
}
```

---

### 9. Get Complaint by ID

**Request:**
```
GET {{base_url}}/complaints/{{complaint_mongodb_id}}
Authorization: Bearer {{user_token}}
```

**Expected Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "_id": "65a1b2c3d4e5f6g7h8i9j0k3",
    "complaintId": "CSB-20260103-A7F9",
    "userId": "65a1b2c3d4e5f6g7h8i9j0k1",
    "category": "Financial Fraud",
    "status": "SUBMITTED",
    "originalText": "I lost ₹5000 through UPI fraud...",
    "extractedData": { ... },
    "formData": { ... },
    "isEscalated": false,
    "createdAt": "2024-01-03T10:30:00.000Z",
    "updatedAt": "2024-01-03T10:30:00.000Z"
  }
}
```

**Test Cases:**
- ✅ User can access their own complaint
- ❌ User tries to access another user's complaint → 403 error
- ❌ Invalid complaint ID → 400 error

---

### 10. Get Complaint Status History

**Request:**
```
GET {{base_url}}/complaints/{{complaint_mongodb_id}}/status
Authorization: Bearer {{user_token}}
```

**Expected Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "complaintId": "CSB-20260103-A7F9",
    "currentStatus": "SUBMITTED",
    "isEscalated": false,
    "statusHistory": [
      {
        "_id": "65a1b2c3d4e5f6g7h8i9j0k4",
        "complaintId": "65a1b2c3d4e5f6g7h8i9j0k3",
        "status": "SUBMITTED",
        "changedBy": "SYSTEM",
        "changedByUserId": null,
        "message": "Your complaint has been submitted successfully.",
        "timestamp": "2024-01-03T10:30:00.000Z"
      }
    ]
  }
}
```

---

## 👨‍💼 Admin Operations

**Note:** All admin endpoints require `Authorization: Bearer {{admin_token}}`

### 11. Get All Complaints (Admin)

**Request:**
```
GET {{base_url}}/admin/complaints
Authorization: Bearer {{admin_token}}
```

**Query Parameters (Optional):**
- `status=UNDER_REVIEW` - Filter by status
- `category=Financial Fraud` - Filter by category
- `isEscalated=true` - Filter escalated complaints

**Example with Filters:**
```
GET {{base_url}}/admin/complaints?status=SUBMITTED&isEscalated=false
Authorization: Bearer {{admin_token}}
```

**Expected Response (200 OK):**
```json
{
  "success": true,
  "count": 5,
  "data": [
    {
      "_id": "65a1b2c3d4e5f6g7h8i9j0k3",
      "complaintId": "CSB-20260103-A7F9",
      "userId": {
        "_id": "65a1b2c3d4e5f6g7h8i9j0k1",
        "phoneNumber": "+919876543213",
        "role": "USER"
      },
      "category": "Financial Fraud",
      "status": "SUBMITTED",
      "originalText": "I lost ₹5000...",
      "isEscalated": false,
      "createdAt": "2024-01-03T10:30:00.000Z"
    }
  ]
}
```

**Test Cases:**
- ✅ Admin can see all complaints
- ❌ User tries to access → 403 error
- ❌ Invalid token → 401 error

---

### 12. Get Allowed Status Transitions

**Request:**
```
GET {{base_url}}/admin/complaints/{{complaint_mongodb_id}}/allowed-statuses
Authorization: Bearer {{admin_token}}
```

**Expected Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "currentStatus": "SUBMITTED",
    "allowedNextStatuses": ["UNDER_REVIEW", "CLOSED"]
  }
}
```

---

### 13. Update Complaint Status

**Request:**
```
PATCH {{base_url}}/admin/complaints/{{complaint_mongodb_id}}/status
Authorization: Bearer {{admin_token}}
Content-Type: application/json

{
  "status": "UNDER_REVIEW",
  "message": "This custom message will be IGNORED"
}
```

**Expected Response (200 OK):**
```json
{
  "success": true,
  "message": "Status updated successfully",
  "data": {
    "complaintId": "CSB-20260103-A7F9",
    "status": "UNDER_REVIEW",
    "isEscalated": false
  }
}
```

**Important Notes:**
- Custom `message` parameter is **IGNORED**
- System uses predefined template from `adminStatusMessages.js`
- Status transition must be valid according to lifecycle rules

**Valid Status Transitions:**
- `SUBMITTED` → `UNDER_REVIEW`, `CLOSED`
- `UNDER_REVIEW` → `CORRECTION_REQUIRED`, `IN_PROGRESS`, `CLOSED`
- `CORRECTION_REQUIRED` → `UNDER_REVIEW`, `CLOSED`
- `IN_PROGRESS` → `ESCALATED`, `CLOSED`
- `ESCALATED` → `IN_PROGRESS`, `CLOSED`
- `CLOSED` → (terminal, no transitions)

**Test Cases:**
- ✅ Valid transition: `SUBMITTED` → `UNDER_REVIEW`
- ✅ Valid transition: `UNDER_REVIEW` → `IN_PROGRESS`
- ✅ Valid transition: `IN_PROGRESS` → `ESCALATED` (sets `isEscalated: true`)
- ❌ Invalid transition: `SUBMITTED` → `IN_PROGRESS` → 400 error
- ❌ Invalid transition: `CLOSED` → `UNDER_REVIEW` → 400 error
- ❌ Same status: `UNDER_REVIEW` → `UNDER_REVIEW` → 400 error

**Example: Update to IN_PROGRESS**
```
PATCH {{base_url}}/admin/complaints/{{complaint_mongodb_id}}/status
Authorization: Bearer {{admin_token}}
Content-Type: application/json

{
  "status": "IN_PROGRESS"
}
```

**Example: Escalate Complaint**
```
PATCH {{base_url}}/admin/complaints/{{complaint_mongodb_id}}/status
Authorization: Bearer {{admin_token}}
Content-Type: application/json

{
  "status": "ESCALATED"
}
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Status updated successfully",
  "data": {
    "complaintId": "CSB-20260103-A7F9",
    "status": "ESCALATED",
    "isEscalated": true
  }
}
```

---

### 14. Request Correction

**Request:**
```
POST {{base_url}}/admin/complaints/{{complaint_mongodb_id}}/request-correction
Authorization: Bearer {{admin_token}}
Content-Type: application/json

{
  "message": "This message is also IGNORED - uses predefined template"
}
```

**Expected Response (200 OK):**
```json
{
  "success": true,
  "message": "Correction requested",
  "data": {
    "complaintId": "CSB-20260103-A7F9",
    "status": "CORRECTION_REQUIRED"
  }
}
```

**Notes:**
- Only works if current status is `UNDER_REVIEW` or `IN_PROGRESS`
- Custom message is ignored
- Uses predefined template: "Additional information is required to proceed."

**Test Cases:**
- ✅ Valid: `UNDER_REVIEW` → `CORRECTION_REQUIRED`
- ✅ Valid: `IN_PROGRESS` → `CORRECTION_REQUIRED`
- ❌ Invalid: `SUBMITTED` → `CORRECTION_REQUIRED` → 400 error

---

## 💬 Support Operations

**Note:** Support endpoints require authentication but allow both USER and SUPPORT roles

### 15. Get Complaint Messages

**Request:**
```
GET {{base_url}}/support/complaints/{{complaint_mongodb_id}}/messages
Authorization: Bearer {{user_token}}
```

**Expected Response (200 OK):**
```json
{
  "success": true,
  "count": 2,
  "data": [
    {
      "_id": "65a1b2c3d4e5f6g7h8i9j0k5",
      "complaintId": "65a1b2c3d4e5f6g7h8i9j0k3",
      "senderRole": "USER",
      "senderId": {
        "_id": "65a1b2c3d4e5f6g7h8i9j0k1",
        "phoneNumber": "+919876543213",
        "role": "USER"
      },
      "messageText": "I need help with my complaint",
      "timestamp": "2024-01-03T10:35:00.000Z"
    },
    {
      "_id": "65a1b2c3d4e5f6g7h8i9j0k6",
      "complaintId": "65a1b2c3d4e5f6g7h8i9j0k3",
      "senderRole": "SUPPORT",
      "senderId": {
        "_id": "65a1b2c3d4e5f6g7h8i9j0k2",
        "phoneNumber": "+919876543211",
        "role": "SUPPORT"
      },
      "messageText": "We understand your concern. Please stay calm.",
      "timestamp": "2024-01-03T10:36:00.000Z"
    }
  ]
}
```

**Test Cases:**
- ✅ User can see messages for their own complaint
- ✅ Support can see messages for any complaint
- ❌ User tries to see messages for another user's complaint → 403 error

---

### 16. Send Support Message (User)

**Request:**
```
POST {{base_url}}/support/complaints/{{complaint_mongodb_id}}/messages
Authorization: Bearer {{user_token}}
Content-Type: application/json

{
  "messageText": "I need more information about my complaint status"
}
```

**Expected Response (201 Created):**
```json
{
  "success": true,
  "message": "Message sent successfully",
  "data": {
    "_id": "65a1b2c3d4e5f6g7h8i9j0k7",
    "complaintId": "65a1b2c3d4e5f6g7h8i9j0k3",
    "senderRole": "USER",
    "senderId": {
      "_id": "65a1b2c3d4e5f6g7h8i9j0k1",
      "phoneNumber": "+919876543213",
      "role": "USER"
    },
    "messageText": "I need more information about my complaint status",
    "timestamp": "2024-01-03T10:40:00.000Z"
  }
}
```

**Test Cases:**
- ✅ User can message their own complaint
- ❌ User tries to message another user's complaint → 403 error

---

### 17. Send Support Message (Support - Valid)

**Request:**
```
POST {{base_url}}/support/complaints/{{complaint_mongodb_id}}/messages
Authorization: Bearer {{support_token}}
Content-Type: application/json

{
  "messageText": "We understand your concern. Please stay calm and provide any additional details you remember."
}
```

**Expected Response (201 Created):**
```json
{
  "success": true,
  "message": "Message sent successfully",
  "data": {
    "_id": "65a1b2c3d4e5f6g7h8i9j0k8",
    "complaintId": "65a1b2c3d4e5f6g7h8i9j0k3",
    "senderRole": "SUPPORT",
    "senderId": {
      "_id": "65a1b2c3d4e5f6g7h8i9j0k2",
      "phoneNumber": "+919876543211",
      "role": "SUPPORT"
    },
    "messageText": "We understand your concern. Please stay calm and provide any additional details you remember.",
    "timestamp": "2024-01-03T10:45:00.000Z"
  }
}
```

---

### 18. Send Support Message (Support - Invalid - Contains Forbidden Phrases)

**Request:**
```
POST {{base_url}}/support/complaints/{{complaint_mongodb_id}}/messages
Authorization: Bearer {{support_token}}
Content-Type: application/json

{
  "messageText": "We guarantee that you will recover your money. The bank will refund your amount."
}
```

**Expected Response (400 Bad Request):**
```json
{
  "success": false,
  "message": "Support messages cannot make promises or impersonate authorities.",
  "violations": ["guarantee", "will recover", "bank will refund"]
}
```

**Forbidden Phrases:**
- `guarantee`
- `promise`
- `will recover`
- `will get back`
- `we assure`
- `bank will refund`
- `bank will`
- `police will`
- `we will investigate`
- `we will contact`
- `money will be returned`
- `funds will be recovered`
- `guaranteed recovery`
- `assured refund`

**Test Cases:**
- ✅ Support message without forbidden phrases → 201 Created
- ❌ Support message with "guarantee" → 400 error
- ❌ Support message with "bank will refund" → 400 error
- ✅ User messages are NOT validated (can say anything)

---

## ❌ Error Scenarios

### 19. Authentication Errors

#### Missing Token
```
GET {{base_url}}/complaints
(No Authorization header)
```

**Expected Response (401 Unauthorized):**
```json
{
  "success": false,
  "message": "Authentication required. Please login."
}
```

#### Invalid Token
```
GET {{base_url}}/complaints
Authorization: Bearer invalid_token_here
```

**Expected Response (401 Unauthorized):**
```json
{
  "success": false,
  "message": "Invalid token. Please login again."
}
```

#### Expired Token
```
GET {{base_url}}/complaints
Authorization: Bearer expired_token_here
```

**Expected Response (401 Unauthorized):**
```json
{
  "success": false,
  "message": "Token expired. Please login again."
}
```

---

### 20. Authorization Errors

#### User Tries Admin Endpoint
```
GET {{base_url}}/admin/complaints
Authorization: Bearer {{user_token}}
```

**Expected Response (403 Forbidden):**
```json
{
  "success": false,
  "message": "Access denied. Insufficient permissions."
}
```

#### User Tries to Access Another User's Complaint
```
GET {{base_url}}/complaints/another_user_complaint_id
Authorization: Bearer {{user_token}}
```

**Expected Response (403 Forbidden or 400 Bad Request):**
```json
{
  "success": false,
  "message": "Access denied"
}
```

---

### 21. Validation Errors

#### Invalid Status Transition
```
PATCH {{base_url}}/admin/complaints/{{complaint_mongodb_id}}/status
Authorization: Bearer {{admin_token}}
Content-Type: application/json

{
  "status": "IN_PROGRESS"
}
```

**If current status is `SUBMITTED`, Expected Response (400 Bad Request):**
```json
{
  "success": false,
  "message": "Invalid status transition from SUBMITTED to IN_PROGRESS. Allowed transitions: UNDER_REVIEW, CLOSED"
}
```

#### Invalid Complaint Data
```
POST {{base_url}}/complaints
Authorization: Bearer {{user_token}}
Content-Type: application/json

{
  "originalText": "",
  "formData": {
    "amount": -1000
  }
}
```

**Expected Response (400 Bad Request):**
```json
{
  "success": false,
  "message": "Complaint text is required"
}
```

#### Invalid UPI Format
```
POST {{base_url}}/complaints
Authorization: Bearer {{user_token}}
Content-Type: application/json

{
  "originalText": "UPI fraud",
  "formData": {
    "upiId": "invalid-upi-format"
  }
}
```

**Expected Response (400 Bad Request):**
```json
{
  "success": false,
  "message": "Validation failed: Invalid UPI ID format"
}
```

---

### 22. Rate Limiting

#### Too Many OTP Requests
```
POST {{base_url}}/auth/send-otp
Content-Type: application/json

{
  "phoneNumber": "+919876543213"
}
```

**After 5 requests in 15 minutes, Expected Response (429 Too Many Requests):**
```json
{
  "success": false,
  "message": "Too many requests. Please try again later."
}
```

---

## 📊 Test Data Examples

### Complaint Examples

#### Financial Fraud
```json
{
  "originalText": "I lost ₹10,000 through UPI fraud on PhonePe on 2024-01-02 at 3:30 PM. The fraudster's UPI ID was scammer@ybl. Transaction ID: T987654321.",
  "formData": {
    "amount": 10000,
    "platform": "PhonePe",
    "transactionId": "T987654321",
    "upiId": "scammer@ybl",
    "date": "2024-01-02",
    "time": "15:30"
  }
}
```

#### Scam Calls
```json
{
  "originalText": "Received a fake call from someone claiming to be from my bank. They asked for my OTP and tried to steal my account details on 2024-01-01.",
  "formData": {
    "phoneNumber": "+919876543210",
    "date": "2024-01-01"
  }
}
```

#### Phishing
```json
{
  "originalText": "Clicked on a malicious link in an email that looked like it was from my bank. The URL was https://fake-bank.com/phishing",
  "formData": {
    "url": "https://fake-bank.com/phishing",
    "email": "victim@example.com"
  }
}
```

#### Cyber Harassment
```json
{
  "originalText": "Someone created a fake Instagram account impersonating me and sending threatening messages to my friends.",
  "formData": {
    "platform": "Instagram",
    "date": "2024-01-03"
  }
}
```

---

## 🔄 Complete Testing Workflow

### Recommended Testing Order

1. **Setup**
   - Create Postman environment
   - Set base_url variable

2. **Authentication**
   - Send OTP (User) → Save user_token
   - Send OTP (Admin) → Save admin_token
   - Send OTP (Support) → Save support_token

3. **User Flow**
   - Create complaint → Save complaint_id and complaint_mongodb_id
   - Get user's complaints
   - Get complaint by ID
   - Get complaint status

4. **Admin Flow**
   - Get all complaints
   - Get allowed status transitions
   - Update status: SUBMITTED → UNDER_REVIEW
   - Update status: UNDER_REVIEW → IN_PROGRESS
   - Update status: IN_PROGRESS → ESCALATED
   - Request correction (UNDER_REVIEW → CORRECTION_REQUIRED)
   - Update status: CORRECTION_REQUIRED → UNDER_REVIEW
   - Update status: UNDER_REVIEW → CLOSED

5. **Support Flow**
   - Get complaint messages
   - Send message (User)
   - Send message (Support - Valid)
   - Send message (Support - Invalid - test forbidden phrases)

6. **Error Testing**
   - Test invalid tokens
   - Test unauthorized access
   - Test invalid status transitions
   - Test validation errors
   - Test rate limiting

---

## 📝 Postman Collection Structure

### Recommended Collection Organization

```
CyberSafe Bridge API
├── Authentication
│   ├── Send OTP (User)
│   ├── Verify OTP (User)
│   ├── Send OTP (Admin)
│   ├── Verify OTP (Admin)
│   ├── Send OTP (Support)
│   └── Verify OTP (Support)
├── User Operations
│   ├── Create Complaint
│   ├── Get User Complaints
│   ├── Get Complaint by ID
│   └── Get Complaint Status
├── Admin Operations
│   ├── Get All Complaints
│   ├── Get Allowed Status Transitions
│   ├── Update Status (SUBMITTED → UNDER_REVIEW)
│   ├── Update Status (UNDER_REVIEW → IN_PROGRESS)
│   ├── Update Status (IN_PROGRESS → ESCALATED)
│   ├── Request Correction
│   └── Update Status (Close Complaint)
├── Support Operations
│   ├── Get Complaint Messages
│   ├── Send Message (User)
│   ├── Send Message (Support - Valid)
│   └── Send Message (Support - Invalid)
└── Error Scenarios
    ├── Missing Token
    ├── Invalid Token
    ├── Unauthorized Access
    ├── Invalid Status Transition
    └── Rate Limiting
```

---

## ✅ Checklist

- [ ] Environment variables configured
- [ ] All authentication endpoints tested
- [ ] User complaint operations tested
- [ ] Admin status updates tested (all valid transitions)
- [ ] Invalid status transitions tested
- [ ] Support messaging tested (valid and invalid)
- [ ] Forbidden phrases validation tested
- [ ] Access control tested (403 errors)
- [ ] Error scenarios tested
- [ ] Rate limiting tested

---

## 🎯 Key Testing Points

1. **Status Lifecycle**: Test all valid transitions and verify invalid ones are rejected
2. **Admin Messages**: Verify custom messages are ignored, only templates used
3. **Support Validation**: Verify forbidden phrases are caught for SUPPORT role only
4. **Access Control**: Verify USER can only access their own complaints
5. **ComplaintId Format**: Verify format is `CSB-YYYYMMDD-XXXX`
6. **Disclaimer**: Verify disclaimer appears in complaint creation response
7. **Token Management**: Verify tokens are saved and used correctly

---

**Happy Testing! 🚀**

