import { complaintStatusEnum } from '../models/Complaint.model.js';

/**
 * Status lifecycle enforcement for complaints
 * Defines valid transitions and rules
 */

/**
 * ALLOWED STATUS TRANSITIONS
 * Centralized constant for lifecycle enforcement
 */
export const STATUS_TRANSITIONS = {
  SUBMITTED: ['UNDER_REVIEW', 'CLOSED'],
  UNDER_REVIEW: ['CORRECTION_REQUIRED', 'IN_PROGRESS', 'CLOSED'],
  CORRECTION_REQUIRED: ['UNDER_REVIEW', 'CLOSED'],
  IN_PROGRESS: ['ESCALATED', 'CLOSED'],
  ESCALATED: ['IN_PROGRESS', 'CLOSED'],
  CLOSED: [], // Terminal state
};

/**
 * Check if status transition is valid
 * Throws error if transition is invalid
 */
export const isValidTransition = (currentStatus, newStatus) => {
  if (!currentStatus || !newStatus) {
    throw new Error('Current status and new status are required');
  }
  if (currentStatus === newStatus) {
    throw new Error('Cannot transition to the same status');
  }
  if (currentStatus === 'CLOSED') {
    throw new Error('Cannot change status of a closed complaint');
  }

  const allowedTransitions = STATUS_TRANSITIONS[currentStatus];
  if (!allowedTransitions || !allowedTransitions.includes(newStatus)) {
    throw new Error(
      `Invalid status transition from ${currentStatus} to ${newStatus}. Allowed transitions: ${allowedTransitions?.join(', ') || 'none'}`
    );
  }

  return true;
};

/**
 * Get allowed next statuses for current status
 */
export const getAllowedNextStatuses = (currentStatus) => {
  if (!currentStatus) return [];
  return STATUS_TRANSITIONS[currentStatus] || [];
};

/**
 * Validate status value
 */
export const isValidStatus = (status) => {
  return complaintStatusEnum.includes(status);
};

/**
 * Get status transition message template
 */
export const getStatusMessage = (status) => {
  const messages = {
    SUBMITTED: 'Your complaint has been submitted successfully.',
    UNDER_REVIEW: 'Your complaint is under review by our team.',
    CORRECTION_REQUIRED:
      'Please review and correct the information in your complaint.',
    IN_PROGRESS: 'Your complaint is being processed.',
    ESCALATED: 'Your complaint has been escalated for priority handling.',
    CLOSED: 'Your complaint has been closed.',
  };
  return messages[status] || 'Status updated.';
};

