import { analyzeComplaintText } from '../services/mlService.js';
import {
  createComplaint,
  getUserComplaints,
  getComplaintById,
  getComplaintStatusHistory,
} from '../services/complaintService.js';
import { SYSTEM_DISCLAIMER } from '../config/constants.js';

/**
 * Complaint Controller
 */

// Analyze description to identify category and extract entities
export const analyzeDescriptionController = async (req, res, next) => {
  try {
    const { text } = req.body;

    if (!text || typeof text !== 'string' || text.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Description text is required',
      });
    }

    // Call ML service for analysis
    const analysis = await analyzeComplaintText(text.trim());

    res.status(200).json({
      success: true,
      data: {
        category: analysis.category,
        extractedEntities: analysis.extractedEntities,
        confidenceScore: analysis.confidenceScore,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const createComplaintController = async (req, res, next) => {
  try {
    const { originalText, category, formData } = req.body;
    const userId = req.user._id;

    if (!originalText || originalText.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Complaint text is required',
      });
    }

    if (!category) {
      return res.status(400).json({
        success: false,
        message: 'Category is required',
      });
    }

    // Extract entities from original text for storage
    const analysis = await analyzeComplaintText(originalText.trim());

    // Create complaint with provided category (frontend already identified it)
    const complaint = await createComplaint(userId, {
      originalText: originalText.trim(),
      category: category, // Use category from frontend
      extractedData: analysis.extractedEntities,
      formData: formData || {},
    });

    res.status(201).json({
      success: true,
      message: 'Complaint submitted successfully',
      data: {
        complaintId: complaint.complaintId,
        id: complaint._id,
        category: complaint.category,
        status: complaint.status,
        createdAt: complaint.createdAt,
      },
      meta: {
        disclaimer: SYSTEM_DISCLAIMER,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getUserComplaintsController = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { status, category } = req.query;

    const complaints = await getUserComplaints(userId, { status, category });

    res.status(200).json({
      success: true,
      count: complaints.length,
      data: complaints,
    });
  } catch (error) {
    next(error);
  }
};

export const getComplaintByIdController = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;
    const userRole = req.user.role;

    const complaint = await getComplaintById(id, userId, userRole);

    res.status(200).json({
      success: true,
      data: complaint,
    });
  } catch (error) {
    next(error);
  }
};

export const getComplaintStatusController = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;
    const userRole = req.user.role;

    const complaint = await getComplaintById(id, userId, userRole);
    const statusHistory = await getComplaintStatusHistory(id);

    res.status(200).json({
      success: true,
      data: {
        complaintId: complaint.complaintId,
        currentStatus: complaint.status,
        isEscalated: complaint.isEscalated,
        statusHistory,
      },
    });
  } catch (error) {
    next(error);
  }
};

