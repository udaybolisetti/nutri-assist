const User = require('../models/User');
const Client = require('../models/Client');
const { createLog } = require('../utils/logger');

// @desc    Get all users (admin only)
// @route   GET /api/users
// @access  Admin
const getAllUsers = async (req, res) => {
  const { role, page = 1, limit = 20, search, sort = '-createdAt' } = req.query;

  const query = {};
  if (role) query.role = role;
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }

  const total = await User.countDocuments(query);
  const users = await User.find(query)
    .sort(sort)
    .limit(limit * 1)
    .skip((page - 1) * limit)
    .select('-password -refreshToken -resetPasswordToken');

  res.status(200).json({
    success: true,
    count: users.length,
    total,
    page: parseInt(page),
    pages: Math.ceil(total / limit),
    data: users,
  });
};

// @desc    Get single user
// @route   GET /api/users/:id
// @access  Private (own profile or admin)
const getUser = async (req, res) => {
  const user = await User.findById(req.params.id).select('-password -refreshToken');

  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }

  // Only allow access to own profile or admin
  if (req.user.role !== 'admin' && req.user._id.toString() !== req.params.id) {
    return res.status(403).json({ success: false, message: 'Not authorized to view this user' });
  }

  res.status(200).json({ success: true, data: user });
};

// @desc    Update user profile
// @route   PUT /api/users/:id
// @access  Private (own profile or admin)
const updateUser = async (req, res) => {
  // Prevent non-admins from changing role
  if (req.user.role !== 'admin') {
    delete req.body.role;
    delete req.body.isApproved;
    delete req.body.isActive;
  }

  // Don't allow password update through this route
  delete req.body.password;

  // Handle profile image upload
  if (req.file) {
    req.body.profileImage = `/uploads/${req.file.filename}`;
  }

  const user = await User.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  }).select('-password -refreshToken');

  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }

  await createLog({ action: 'USER_UPDATE', userId: req.user._id, userEmail: req.user.email, details: { updated: req.params.id } });

  res.status(200).json({ success: true, message: 'Profile updated', data: user });
};

// @desc    Delete user (admin only)
// @route   DELETE /api/users/:id
// @access  Admin
const deleteUser = async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }

  if (user._id.toString() === req.user._id.toString()) {
    return res.status(400).json({ success: false, message: 'Cannot delete your own account' });
  }

  // Soft delete
  user.isActive = false;
  await user.save({ validateBeforeSave: false });

  await createLog({ action: 'USER_DELETE', userId: req.user._id, userEmail: req.user.email, details: { deleted: user.email }, level: 'warn' });

  res.status(200).json({ success: true, message: 'User deactivated' });
};

// @desc    Approve or reject dietitian
// @route   PUT /api/users/:id/approve
// @access  Admin
const approveDietitian = async (req, res) => {
  const { isApproved } = req.body;
  const user = await User.findById(req.params.id);

  if (!user || user.role !== 'dietitian') {
    return res.status(404).json({ success: false, message: 'Dietitian not found' });
  }

  user.isApproved = isApproved;
  await user.save({ validateBeforeSave: false });

  await createLog({ action: isApproved ? 'DIETITIAN_APPROVED' : 'DIETITIAN_REJECTED', userId: req.user._id, details: { dietitian: user.email }, level: 'warn' });

  res.status(200).json({ success: true, message: `Dietitian ${isApproved ? 'approved' : 'rejected'}`, data: user });
};

// @desc    Update password
// @route   PUT /api/users/:id/password
// @access  Private (own only)
const updatePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id).select('+password');
  const isMatch = await user.matchPassword(currentPassword);

  if (!isMatch) {
    return res.status(401).json({ success: false, message: 'Current password is incorrect' });
  }

  user.password = newPassword;
  await user.save();

  res.status(200).json({ success: true, message: 'Password updated successfully' });
};

module.exports = { getAllUsers, getUser, updateUser, deleteUser, approveDietitian, updatePassword };
