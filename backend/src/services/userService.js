import User from '../models/User.model.js';

/**
 * Update user profile (name)
 */
export const updateUserProfile = async (userId, name) => {
  if (!name || !name.trim()) {
    throw new Error('Name is required');
  }

  const user = await User.findById(userId);
  if (!user) {
    throw new Error('User not found');
  }

  user.name = name.trim();
  await user.save();

  return {
    id: user._id,
    phoneNumber: user.phoneNumber || null,
    email: user.email || null,
    name: user.name || null,
    role: user.role,
  };
};

