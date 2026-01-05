import { updateUserProfile } from '../services/userService.js';

/**
 * User Controller
 */

export const updateProfileController = async (req, res, next) => {
  try {
    const { name } = req.body;
    const userId = req.user._id;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Name is required',
      });
    }

    const user = await updateUserProfile(userId, name);

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: { user },
    });
  } catch (error) {
    next(error);
  }
};

