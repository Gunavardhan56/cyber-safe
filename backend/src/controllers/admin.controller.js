import {
  getAllComplaints,
  updateComplaintStatus,
  requestCorrection,
} from '../services/complaintService.js';
import { getAllowedNextStatuses } from '../utils/statusLifecycle.js';

/**
 * Admin Controller
 */

export const getAllComplaintsController = async (req, res, next) => {
  try {
    const { status, category, isEscalated } = req.query;

    const filters = {};
    if (status) filters.status = status;
    if (category) filters.category = category;
    if (isEscalated !== undefined) filters.isEscalated = isEscalated === 'true';

    const complaints = await getAllComplaints(filters);

    res.status(200).json({
      success: true,
      count: complaints.length,
      data: complaints,
    });
  } catch (error) {
    next(error);
  }
};

export const updateComplaintStatusController = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, message } = req.body;
    const adminUserId = req.user._id;

    if (!status) {
      return res.status(400).json({
        success: false,
        message: 'Status is required',
      });
    }

    const complaint = await updateComplaintStatus(
      id,
      status,
      adminUserId,
      message
    );

    res.status(200).json({
      success: true,
      message: 'Status updated successfully',
      data: {
        complaintId: complaint.complaintId,
        status: complaint.status,
        isEscalated: complaint.isEscalated,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const requestCorrectionController = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { message } = req.body;
    const adminUserId = req.user._id;

    const complaint = await requestCorrection(id, adminUserId, message);

    res.status(200).json({
      success: true,
      message: 'Correction requested',
      data: {
        complaintId: complaint.complaintId,
        status: complaint.status,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getComplaintAllowedStatusesController = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Get complaint to check current status
    const Complaint = (await import('../models/Complaint.model.js')).default;
    const complaint = await Complaint.findById(id);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found',
      });
    }

    const allowedStatuses = getAllowedNextStatuses(complaint.status);

    res.status(200).json({
      success: true,
      data: {
        currentStatus: complaint.status,
        allowedNextStatuses: allowedStatuses,
      },
    });
  } catch (error) {
    next(error);
  }
};

