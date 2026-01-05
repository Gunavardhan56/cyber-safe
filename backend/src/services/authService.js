import User from '../models/User.model.js';
import OTP from '../models/OTP.model.js';
import jwt from 'jsonwebtoken';
import { sanitizePhone } from '../utils/validators.js';

/**
 * Authentication Service
 * Handles OTP generation, verification, and user management
 */

const OTP_EXPIRY_MINUTES = parseInt(process.env.OTP_EXPIRY_MINUTES) || 10;
const OTP_MOCK_MODE = process.env.OTP_MOCK_MODE === 'true';

/**
 * Generate OTP (mock or real)
 */
const generateOTP = () => {
  if (OTP_MOCK_MODE) {
    return '123456'; // Mock OTP for development
  }
  return Math.floor(100000 + Math.random() * 900000).toString();
};

/**
 * Send OTP to phone number or email
 */
export const sendOTP = async (phoneNumber, email) => {
  let identifier = null;
  let sanitizedIdentifier = null;
  let identifierType = null;

  if (phoneNumber) {
    sanitizedIdentifier = sanitizePhone(phoneNumber);
    if (!sanitizedIdentifier) {
      throw new Error('Invalid phone number');
    }
    // Ensure phone number starts with + if it doesn't already
    if (!sanitizedIdentifier.startsWith('+')) {
      // If it's a 10-digit Indian number, add +91
      if (/^[0-9]{10}$/.test(sanitizedIdentifier)) {
        sanitizedIdentifier = '+91' + sanitizedIdentifier;
      } else {
        sanitizedIdentifier = '+' + sanitizedIdentifier;
      }
    }
    identifier = sanitizedIdentifier;
    identifierType = 'phone';
  } else if (email) {
    sanitizedIdentifier = email.toLowerCase().trim();
    if (!/^\S+@\S+\.\S+$/.test(sanitizedIdentifier)) {
      throw new Error('Invalid email address');
    }
    identifier = sanitizedIdentifier;
    identifierType = 'email';
  } else {
    throw new Error('Phone number or email is required');
  }

  // Generate OTP
  const otp = generateOTP();
  const expiresAt = new Date();
  expiresAt.setMinutes(expiresAt.getMinutes() + OTP_EXPIRY_MINUTES);

  // Delete any existing OTPs for this identifier
  // Note: OTP model uses phoneNumber field, so we use it for both phone and email
  await OTP.deleteMany({ phoneNumber: identifier });

  // Save new OTP
  await OTP.create({
    phoneNumber: identifier, // Using phoneNumber field for both
    otp,
    expiresAt,
  });

  // In production, send SMS or Email here
  // For now, log it (in mock mode, always return 123456)
  console.log(`📱 OTP for ${identifierType === 'phone' ? 'phone' : 'email'} ${identifier}: ${otp}`);

  return {
    message: OTP_MOCK_MODE
      ? 'OTP sent (mock mode: use 123456)'
      : identifierType === 'phone'
      ? 'OTP sent to your phone'
      : 'OTP sent to your email',
    expiresIn: OTP_EXPIRY_MINUTES,
    otp: otp, // Include OTP in response for development/demo purposes
  };
};

/**
 * Verify OTP and authenticate user
 */
export const verifyOTP = async (phoneNumber, email, otp, name = null) => {
  let identifier = null;
  let sanitizedIdentifier = null;

  if (phoneNumber) {
    sanitizedIdentifier = sanitizePhone(phoneNumber);
    if (!sanitizedIdentifier) {
      throw new Error('Invalid phone number');
    }
    // Ensure phone number starts with + if it doesn't already
    if (!sanitizedIdentifier.startsWith('+')) {
      // If it's a 10-digit Indian number, add +91
      if (/^[0-9]{10}$/.test(sanitizedIdentifier)) {
        sanitizedIdentifier = '+91' + sanitizedIdentifier;
      } else {
        sanitizedIdentifier = '+' + sanitizedIdentifier;
      }
    }
    identifier = { phoneNumber: sanitizedIdentifier };
  } else if (email) {
    sanitizedIdentifier = email.toLowerCase().trim();
    if (!/^\S+@\S+\.\S+$/.test(sanitizedIdentifier)) {
      throw new Error('Invalid email address');
    }
    identifier = { email: sanitizedIdentifier };
  } else {
    throw new Error('Phone number or email is required');
  }

  // Find OTP - OTP model uses phoneNumber field, so we need to handle both
  // For now, use phoneNumber field for both (email users will have phoneNumber as email temporarily)
  // In production, you'd want a separate email OTP model or unified identifier field
  const otpRecord = await OTP.findOne({
    phoneNumber: sanitizedIdentifier, // Using phoneNumber field for both
    verified: false,
  });

  if (!otpRecord) {
    throw new Error('OTP not found or already used');
  }

  // Check expiry
  if (new Date() > otpRecord.expiresAt) {
    await OTP.deleteOne({ _id: otpRecord._id });
    throw new Error('OTP expired. Please request a new one.');
  }

  // Verify OTP
  if (otpRecord.otp !== otp) {
    throw new Error('Invalid OTP');
  }

  // Mark OTP as verified
  otpRecord.verified = true;
  await otpRecord.save();

  // Find or create user
  let user = await User.findOne(identifier);
  const isNewUser = !user;
  
  if (!user) {
    // Create user with only the provided identifier (phoneNumber OR email)
    const userData = {
      ...identifier,
      role: 'USER',
    };
    
    // Only add name if provided
    if (name && name.trim()) {
      userData.name = name.trim();
    }
    
    try {
      user = await User.create(userData);
    } catch (error) {
      console.error('Error creating user:', error);
      // If it's a duplicate key error, try to find the user again
      if (error.code === 11000) {
        user = await User.findOne(identifier);
        if (!user) {
          throw new Error('User creation failed due to duplicate key');
        }
      } else {
        throw error;
      }
    }
  } else {
    // Update name if provided and user doesn't have one (allow updating for existing users too)
    if (name && name.trim() && (!user.name || name.trim() !== user.name.trim())) {
      user.name = name.trim();
      await user.save();
    }
  }

  // Generate JWT token
  if (!process.env.JWT_SECRET) {
    console.error('❌ JWT_SECRET is not set in environment variables');
    throw new Error('JWT_SECRET is not configured. Please set it in your .env file.');
  }

  console.log('✅ Creating JWT token for user:', user._id);
  const token = jwt.sign(
    { userId: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );

  return {
    token,
    user: {
      id: user._id,
      phoneNumber: user.phoneNumber || null,
      email: user.email || null,
      name: user.name || null,
      role: user.role,
    },
    isNewUser,
  };
};

