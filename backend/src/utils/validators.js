/**
 * Validation utilities for CyberSafe Bridge
 * Regex and logical validation rules
 */

// Regex patterns
const PATTERNS = {
  phone: /^\+?[1-9]\d{1,14}$/,
  upi: /^[\w.-]+@[\w]+$/,
  ifsc: /^[A-Z]{4}0[A-Z0-9]{6}$/,
  email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  url: /^(https?:\/\/)?([\da-z\.-]+)\.([a-z\.]{2,6})([\/\w \.-]*)*\/?$/,
};

/**
 * Validate phone number
 */
export const validatePhone = (phone) => {
  if (!phone || typeof phone !== 'string') return false;
  return PATTERNS.phone.test(phone.trim());
};

/**
 * Validate UPI ID
 */
export const validateUPI = (upi) => {
  if (!upi || typeof upi !== 'string') return false;
  return PATTERNS.upi.test(upi.trim());
};

/**
 * Validate IFSC code
 */
export const validateIFSC = (ifsc) => {
  if (!ifsc || typeof ifsc !== 'string') return false;
  return PATTERNS.ifsc.test(ifsc.trim().toUpperCase());
};

/**
 * Validate email
 */
export const validateEmail = (email) => {
  if (!email || typeof email !== 'string') return false;
  return PATTERNS.email.test(email.trim());
};

/**
 * Validate URL
 */
export const validateURL = (url) => {
  if (!url || typeof url !== 'string') return false;
  return PATTERNS.url.test(url.trim());
};

/**
 * Validate amount (must be > 0)
 */
export const validateAmount = (amount) => {
  const num = Number(amount);
  return !isNaN(num) && num > 0;
};

/**
 * Validate date (must not be in future)
 */
export const validateDate = (date) => {
  if (!date) return false;
  const dateObj = new Date(date);
  if (isNaN(dateObj.getTime())) return false;
  return dateObj <= new Date();
};

/**
 * Validate complaint form data based on category
 */
export const validateComplaintFormData = (category, formData) => {
  const errors = [];

  if (!formData || typeof formData !== 'object') {
    return { valid: false, errors: ['Form data is required'] };
  }

  // Common validations
  if (formData.amount !== undefined && formData.amount !== null) {
    if (!validateAmount(formData.amount)) {
      errors.push('Amount must be greater than 0');
    }
  }

  if (formData.date) {
    if (!validateDate(formData.date)) {
      errors.push('Date cannot be in the future');
    }
  }

  // Category-specific validations
  if (category === 'Financial Fraud' || category.includes('Fraud')) {
    if (formData.upiId && !validateUPI(formData.upiId)) {
      errors.push('Invalid UPI ID format');
    }
    if (formData.ifsc && !validateIFSC(formData.ifsc)) {
      errors.push('Invalid IFSC code format');
    }
  }

  if (formData.email && !validateEmail(formData.email)) {
    errors.push('Invalid email format');
  }

  if (formData.phoneNumber && !validatePhone(formData.phoneNumber)) {
    errors.push('Invalid phone number format');
  }

  if (formData.url && !validateURL(formData.url)) {
    errors.push('Invalid URL format');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
};

/**
 * Sanitize phone number (remove spaces, ensure format)
 */
export const sanitizePhone = (phone) => {
  if (!phone) return null;
  return phone.trim().replace(/\s+/g, '');
};

