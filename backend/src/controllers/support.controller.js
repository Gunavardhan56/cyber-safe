import {
  getComplaintMessages,
  sendSupportMessage,
} from '../services/supportService.js';

/**
 * Support Controller
 * Access control and message handling
 */

export const getComplaintMessagesController = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;
    const userRole = req.user.role;

    const messages = await getComplaintMessages(id, userId, userRole);

    res.status(200).json({
      success: true,
      count: messages.length,
      data: messages,
    });
  } catch (error) {
    // Handle 403 errors with proper status code
    if (error.statusCode === 403) {
      return res.status(403).json({
        success: false,
        message: error.message,
      });
    }
    next(error);
  }
};

export const sendSupportMessageController = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { messageText } = req.body;
    const userId = req.user._id;
    const userRole = req.user.role;

    if (!messageText || messageText.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Message text is required',
      });
    }

    // Validation is now handled in supportService
    const message = await sendSupportMessage(
      id,
      userId,
      userRole,
      messageText
    );

    res.status(201).json({
      success: true,
      message: 'Message sent successfully',
      data: message,
    });
  } catch (error) {
    // Handle 403 and 400 errors with proper status codes
    if (error.statusCode === 403) {
      return res.status(403).json({
        success: false,
        message: error.message,
      });
    }
    if (error.statusCode === 400) {
      return res.status(400).json({
        success: false,
        message: error.message,
        violations: error.violations || [],
      });
    }
    next(error);
  }
};

