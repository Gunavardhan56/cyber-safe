import Complaint from '../models/Complaint.model.js';
import ComplaintStatusHistory from '../models/ComplaintStatusHistory.model.js';
import {
  isValidTransition,
  isValidStatus,
} from '../utils/statusLifecycle.js';
import { getAdminStatusMessage } from '../utils/adminStatusMessages.js';
import { validateComplaintFormData } from '../utils/validators.js';

/**
 * Complaint Service
 * Business logic for complaint management
 */

/**
 * Create a new complaint
 */
export const createComplaint = async (userId, complaintData) => {
  const { originalText, category, extractedData, formData } = complaintData;

  // Process extractedData: convert date string to Date object
  const processedExtractedData = { ...(extractedData || {}) };
  if (processedExtractedData.date && typeof processedExtractedData.date === 'string') {
    try {
      processedExtractedData.date = new Date(processedExtractedData.date);
      // Validate the date is valid
      if (isNaN(processedExtractedData.date.getTime())) {
        processedExtractedData.date = null;
      }
    } catch (error) {
      processedExtractedData.date = null;
    }
  }

  // Validate form data
  const validation = validateComplaintFormData(category, formData);
  if (!validation.valid) {
    throw new Error(`Validation failed: ${validation.errors.join(', ')}`);
  }

  // Create complaint
  const complaint = new Complaint({
    userId,
    category,
    originalText,
    extractedData: processedExtractedData,
    formData: formData || {},
    status: 'SUBMITTED',
  });

  await complaint.save();

  // Create initial status history
  await ComplaintStatusHistory.create({
    complaintId: complaint._id,
    status: 'SUBMITTED',
    changedBy: 'SYSTEM',
    message: getAdminStatusMessage('SUBMITTED'),
  });

  return complaint;
};

/**
 * Get user's complaints
 */
export const getUserComplaints = async (userId, filters = {}) => {
  const query = { userId };

  if (filters.status) {
    query.status = filters.status;
  }

  if (filters.category) {
    query.category = filters.category;
  }

  const complaints = await Complaint.find(query)
    .sort({ createdAt: -1 })
    .select('-__v');

  return complaints;
};

/**
 * Get complaint by ID (with ownership check)
 */
export const getComplaintById = async (complaintId, userId, userRole) => {
  const complaint = await Complaint.findById(complaintId);

  if (!complaint) {
    throw new Error('Complaint not found');
  }

  // Users can only see their own complaints
  // Admin and Support can see all
  if (userRole === 'USER' && complaint.userId.toString() !== userId.toString()) {
    throw new Error('Access denied');
  }

  return complaint;
};

/**
 * Get complaint status history
 */
export const getComplaintStatusHistory = async (complaintId) => {
  const history = await ComplaintStatusHistory.find({ complaintId })
    .sort({ timestamp: -1 })
    .populate('changedByUserId', 'phoneNumber role')
    .select('-__v');

  return history;
};

/**
 * Update complaint status (Admin only)
 */
export const updateComplaintStatus = async (
  complaintId,
  newStatus,
  adminUserId,
  customMessage = null
) => {
  if (!isValidStatus(newStatus)) {
    throw new Error('Invalid status');
  }

  const complaint = await Complaint.findById(complaintId);
  if (!complaint) {
    throw new Error('Complaint not found');
  }

  // Check if transition is valid (throws error if invalid)
  isValidTransition(complaint.status, newStatus);

  // Update complaint
  complaint.status = newStatus;
  if (newStatus === 'ESCALATED') {
    complaint.isEscalated = true;
  }
  await complaint.save();

  // Record status history
  // IGNORE customMessage - use only predefined template
  const message = getAdminStatusMessage(newStatus);
  await ComplaintStatusHistory.create({
    complaintId: complaint._id,
    status: newStatus,
    changedBy: 'ADMIN',
    changedByUserId: adminUserId,
    message,
  });

  return complaint;
};

/**
 * Request correction (Admin only)
 */
export const requestCorrection = async (complaintId, adminUserId, message) => {
  const complaint = await Complaint.findById(complaintId);
  if (!complaint) {
    throw new Error('Complaint not found');
  }

  // Only allow if current status allows correction request
  if (
    complaint.status !== 'UNDER_REVIEW' &&
    complaint.status !== 'IN_PROGRESS'
  ) {
    throw new Error('Cannot request correction in current status');
  }

  // Update to CORRECTION_REQUIRED
  // Message parameter is ignored - uses predefined template
  return await updateComplaintStatus(
    complaintId,
    'CORRECTION_REQUIRED',
    adminUserId,
    null // Custom message ignored
  );
};

/**
 * Get all complaints (Admin/Support)
 */
export const getAllComplaints = async (filters = {}) => {
  const query = {};

  if (filters.status) {
    query.status = filters.status;
  }

  if (filters.category) {
    query.category = filters.category;
  }

  if (filters.isEscalated !== undefined) {
    query.isEscalated = filters.isEscalated;
  }

  const complaints = await Complaint.find(query)
    .populate('userId', 'phoneNumber role')
    .sort({ createdAt: -1 })
    .select('-__v');

  return complaints;
};

