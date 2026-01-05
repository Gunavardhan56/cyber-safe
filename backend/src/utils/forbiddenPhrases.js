/**
 * Forbidden phrases for support messages
 * Support messages cannot contain these phrases to prevent promises or authority impersonation
 */

export const FORBIDDEN_PHRASES = [
  'guarantee',
  'promise',
  'will recover',
  'will get back',
  'we assure',
  'bank will refund',
  'bank will',
  'police will',
  'we will investigate',
  'we will contact',
  'money will be returned',
  'funds will be recovered',
  'guaranteed recovery',
  'assured refund',
];

/**
 * Validate support message against forbidden phrases
 * Returns validation result with violations if found
 */
export const validateSupportMessage = (messageText) => {
  if (!messageText || typeof messageText !== 'string') {
    return {
      valid: false,
      violations: [],
      message: 'Message text is required',
    };
  }

  const lowerText = messageText.toLowerCase();
  const violations = FORBIDDEN_PHRASES.filter((phrase) =>
    lowerText.includes(phrase.toLowerCase())
  );

  if (violations.length > 0) {
    return {
      valid: false,
      violations,
      message:
        'Support messages cannot make promises or impersonate authorities.',
    };
  }

  return { valid: true, violations: [] };
};

