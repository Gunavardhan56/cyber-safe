/**
 * Predefined status messages for admin status updates
 * Admins MUST use only these templates - custom messages are ignored
 */

export const ADMIN_STATUS_MESSAGES = {
  SUBMITTED: 'Your complaint has been submitted successfully.',
  UNDER_REVIEW: 'Your complaint is currently under review.',
  CORRECTION_REQUIRED: 'Additional information is required to proceed.',
  IN_PROGRESS: 'Your complaint is being processed.',
  ESCALATED: 'Your complaint has been escalated for further review.',
  CLOSED: 'Your complaint has been closed.',
};

/**
 * Get predefined message for a status
 * Returns the template message - custom messages are ignored
 */
export const getAdminStatusMessage = (status) => {
  return ADMIN_STATUS_MESSAGES[status] || 'Status updated.';
};

