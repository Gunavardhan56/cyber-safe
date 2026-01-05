import { sendOTP, verifyOTP } from '../services/authService.js';

/**
 * Authentication Controller
 */

export const sendOTPController = async (req, res, next) => {
  try {
    const { phoneNumber, email } = req.body;

    if (!phoneNumber && !email) {
      return res.status(400).json({
        success: false,
        message: 'Phone number or email is required',
      });
    }

    const result = await sendOTP(phoneNumber, email);

    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

export const verifyOTPController = async (req, res, next) => {
  try {
    const { phoneNumber, email, otp, name } = req.body;

    console.log('🔐 OTP Verification Request:', {
      hasPhone: !!phoneNumber,
      hasEmail: !!email,
      hasOTP: !!otp,
      hasName: !!name,
    });

    if ((!phoneNumber && !email) || !otp) {
      return res.status(400).json({
        success: false,
        message: 'Phone number or email, and OTP are required',
      });
    }

    const result = await verifyOTP(phoneNumber, email, otp, name);

    res.status(200).json({
      success: true,
      message: 'Authentication successful',
      data: result,
    });
  } catch (error) {
    console.error('❌ OTP Verification Error:', {
      message: error.message,
      name: error.name,
      stack: error.stack,
    });
    next(error);
  }
};

