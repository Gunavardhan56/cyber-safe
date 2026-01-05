# Troubleshooting Guide

## Common Issues

### 1. 500 Internal Server Error on OTP Verification

**Symptoms:**
- `POST http://localhost:3000/auth/verify-otp 500 (Internal Server Error)`

**Possible Causes & Solutions:**

#### a) JWT_SECRET not set
**Solution:** Create a `.env` file in the `backend` directory with:
```env
JWT_SECRET=your-super-secret-jwt-key-change-in-production
```

#### b) MongoDB connection issue
**Solution:** Ensure your MongoDB connection string is correct in `.env`:
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/cybersafe?retryWrites=true&w=majority
```

#### c) User model validation error
**Solution:** Check backend console logs for specific validation errors. Common issues:
- Phone number format must match: `+91XXXXXXXXXX` (12 digits with +91 prefix)
- Email must be valid format
- User already exists (duplicate key error)

### 2. WebSocket Connection Errors

**Symptoms:**
- `WebSocket connection to 'ws://localhost:443/ws' failed`

**Solution:** This is usually a React development server issue and can be safely ignored. It's trying to connect for hot reloading. If it's annoying, you can:
- Ignore it (it doesn't affect functionality)
- Check your React dev server configuration
- Ensure you're running the frontend on the correct port (usually 3000)

### 3. OTP Not Found Error

**Symptoms:**
- "OTP not found or already used"

**Solutions:**
- Make sure you requested an OTP first (call `/auth/send-otp`)
- Use the OTP within 10 minutes (default expiry)
- In mock mode, always use `123456` as OTP
- Check that phone number/email format matches between send and verify

### 4. Environment Variables Checklist

Make sure your `backend/.env` file has:
```env
PORT=3000
NODE_ENV=development
MONGODB_URI=your-mongodb-connection-string
JWT_SECRET=your-secret-key-here
ML_SERVICE_URL=http://localhost:8000
ML_SERVICE_ENABLED=true
OTP_EXPIRY_MINUTES=10
OTP_MOCK_MODE=true
```

### 5. Debugging Steps

1. **Check backend console logs** - They now include detailed error information
2. **Verify environment variables** - Make sure `.env` file exists and is loaded
3. **Test database connection** - Ensure MongoDB is accessible
4. **Check network tab** - Look at the actual error response in browser DevTools
5. **Verify OTP was sent** - Check backend console for OTP value in mock mode

### 6. Testing the Fix

After setting up `.env`:
1. Restart the backend server
2. Try sending OTP again
3. Check backend console for detailed logs
4. Verify OTP with `123456` in mock mode

