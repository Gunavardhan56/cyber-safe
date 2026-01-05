import SupportMessage from '../models/SupportMessage.model.js';
import Complaint from '../models/Complaint.model.js';
import { validateSupportMessage } from '../utils/forbiddenPhrases.js';

/**
 * Support Service
 * Handles support messages and interactions
 */

/**
 * Get messages for a complaint
 */
export const getComplaintMessages = async (complaintId, userId, userRole) => {
  // Verify complaint exists and user has access
  const complaint = await Complaint.findById(complaintId);
  if (!complaint) {
    throw new Error('Complaint not found');
  }

  // Users can only see messages for their own complaints
  // Support can see all
  if (userRole === 'USER' && complaint.userId.toString() !== userId.toString()) {
    const error = new Error('Access denied');
    error.statusCode = 403;
    throw error;
  }

  const messages = await SupportMessage.find({ complaintId })
    .populate('senderId', 'phoneNumber role')
    .sort({ timestamp: 1 })
    .select('-__v');

  return messages;
};

/**
 * Send a support message
 */
export const sendSupportMessage = async (
  complaintId,
  senderId,
  senderRole,
  messageText
) => {
  if (!messageText || messageText.trim().length === 0) {
    throw new Error('Message text is required');
  }

  // Verify complaint exists
  const complaint = await Complaint.findById(complaintId);
  if (!complaint) {
    throw new Error('Complaint not found');
  }

  // Verify access
  // USER can only message complaints they created
  // SUPPORT can message any complaint
  // SYSTEM messages are internal only
  if (
    senderRole === 'USER' &&
    complaint.userId.toString() !== senderId.toString()
  ) {
    const error = new Error('Access denied. You can only message your own complaints.');
    error.statusCode = 403;
    throw error;
  }

  // Support role validation - enforce forbidden phrases
  if (senderRole === 'SUPPORT') {
    const validation = validateSupportMessage(messageText);
    if (!validation.valid) {
      const error = new Error(validation.message);
      error.statusCode = 400;
      error.violations = validation.violations;
      throw error;
    }
  }

  const message = await SupportMessage.create({
    complaintId,
    senderId: senderRole !== 'SYSTEM' ? senderId : null,
    senderRole,
    messageText: messageText.trim(),
  });

  return await SupportMessage.findById(message._id)
    .populate('senderId', 'phoneNumber role')
    .select('-__v');
};

/**
 * Send system message (for notifications)
 */
export const sendSystemMessage = async (complaintId, messageText) => {
  return await sendSupportMessage(complaintId, null, 'SYSTEM', messageText);
};

