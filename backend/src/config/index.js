import dotenv from 'dotenv';

dotenv.config();

/**
 * Configuration helper
 * Validates required environment variables
 */

const requiredEnvVars = ['MONGODB_URI', 'JWT_SECRET'];

const validateEnv = () => {
  const missing = requiredEnvVars.filter((varName) => !process.env[varName]);

  if (missing.length > 0) {
    console.warn(
      `⚠️  Missing environment variables: ${missing.join(', ')}`
    );
    console.warn('Please check your .env file');
  }
};

// Validate on import
validateEnv();

export default {
  port: process.env.PORT || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',
  mongodbUri: process.env.MONGODB_URI,
  jwtSecret: process.env.JWT_SECRET,
  mlServiceUrl: process.env.ML_SERVICE_URL || 'http://localhost:8000',
  mlServiceEnabled: process.env.ML_SERVICE_ENABLED === 'true',
  otpExpiryMinutes: parseInt(process.env.OTP_EXPIRY_MINUTES) || 10,
  otpMockMode: process.env.OTP_MOCK_MODE === 'true',
};

