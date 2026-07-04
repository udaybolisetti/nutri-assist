const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Client = require('../models/Client');
const Notification = require('../models/Notification');
const { sendTokenResponse, generateAccessToken } = require('../utils/generateToken');
const { sendEmail, getPasswordResetEmailHtml } = require('../utils/sendEmail');
const { createLog } = require('../utils/logger');
const { ROLES } = require('../config/constants');

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
const register = async (req, res) => {
  const { name, email, password, role = ROLES.USER, phone, age, gender, height, weight, goal } = req.body;

  // Validate role — only user and dietitian can self-register
  if (role === ROLES.ADMIN) {
    return res.status(403).json({ success: false, message: 'Cannot register as admin' });
  }

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return res.status(400).json({ success: false, message: 'Email already registered' });
  }

  const user = await User.create({
    name, email, password, role, phone, age, gender, height, weight, goal,
    isApproved: role === ROLES.USER, // Users auto-approved; dietitians need admin approval
  });

  // Create Client profile if registering as user
  if (role === ROLES.USER) {
    await Client.create({ userId: user._id });
  }

  // Welcome notification
  await Notification.create({
    userId: user._id,
    title: 'Welcome to Nutri-Assist! 🎉',
    message: `Hi ${name}, your account is ready. Start tracking your nutrition journey!`,
    type: 'success',
  });

  await createLog({ action: 'USER_REGISTER', userId: user._id, userEmail: user.email, userRole: user.role, ipAddress: req.ip });

  sendTokenResponse(user, 201, res, 'Registration successful');
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Please provide email and password' });
  }

  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    return res.status(401).json({ success: false, message: 'Invalid credentials' });
  }

  const isMatch = await user.matchPassword(password);
  if (!isMatch) {
    return res.status(401).json({ success: false, message: 'Invalid credentials' });
  }

  if (!user.isActive) {
    return res.status(401).json({ success: false, message: 'Account has been deactivated. Contact support.' });
  }

  if (user.role === ROLES.DIETITIAN && !user.isApproved) {
    return res.status(403).json({ success: false, message: 'Your dietitian account is pending admin approval' });
  }

  // Update last login
  user.lastLogin = new Date();
  await user.save({ validateBeforeSave: false });

  await createLog({ action: 'USER_LOGIN', userId: user._id, userEmail: user.email, userRole: user.role, ipAddress: req.ip });

  sendTokenResponse(user, 200, res, 'Login successful');
};

// @desc    Logout user
// @route   POST /api/auth/logout
// @access  Private
const logout = async (req, res) => {
  res.cookie('refreshToken', 'none', {
    expires: new Date(Date.now() + 10 * 1000),
    httpOnly: true,
  });
  await createLog({ action: 'USER_LOGOUT', userId: req.user._id, userEmail: req.user.email, ipAddress: req.ip });
  res.status(200).json({ success: true, message: 'Logged out successfully' });
};

// @desc    Refresh access token
// @route   POST /api/auth/refresh-token
// @access  Public (with refresh token)
const refreshToken = async (req, res) => {
  const { refreshToken: token } = req.body || req.cookies;

  if (!token) {
    return res.status(401).json({ success: false, message: 'No refresh token' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid refresh token' });
    }

    const accessToken = generateAccessToken(user._id, user.role);
    res.status(200).json({ success: true, accessToken });
  } catch {
    return res.status(401).json({ success: false, message: 'Invalid or expired refresh token' });
  }
};

// @desc    Forgot password
// @route   POST /api/auth/forgot-password
// @access  Public
const forgotPassword = async (req, res) => {
  const { email } = req.body;

  const user = await User.findOne({ email });
  if (!user) {
    // Don't reveal whether email exists
    return res.status(200).json({ success: true, message: 'If that email exists, a reset link has been sent' });
  }

  // Generate raw token, save hashed version
  const rawToken = crypto.randomBytes(32).toString('hex');
  user.resetPasswordToken = crypto.createHash('sha256').update(rawToken).digest('hex');
  user.resetPasswordExpire = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
  await user.save({ validateBeforeSave: false });

  const resetUrl = `${process.env.CLIENT_URL}/reset-password/${rawToken}`;

  try {
    await sendEmail({
      to: user.email,
      subject: 'Nutri-Assist — Password Reset Request',
      html: getPasswordResetEmailHtml(user.name, resetUrl),
      text: `Reset your password: ${resetUrl}`,
    });
    res.status(200).json({
      success: true,
      message: 'Password reset email sent',
      // In dev, expose the token so you can test without email
      ...(process.env.NODE_ENV === 'development' && { devResetUrl: resetUrl }),
    });
  } catch (error) {
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save({ validateBeforeSave: false });
    return res.status(500).json({ success: false, message: 'Email could not be sent' });
  }
};

// @desc    Reset password
// @route   POST /api/auth/reset-password/:token
// @access  Public
const resetPassword = async (req, res) => {
  const hashedToken = crypto.createHash('sha256').update(req.params.token).digest('hex');

  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpire: { $gt: Date.now() },
  });

  if (!user) {
    return res.status(400).json({ success: false, message: 'Invalid or expired reset token' });
  }

  user.password = req.body.password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpire = undefined;
  await user.save();

  await createLog({ action: 'PASSWORD_RESET', userId: user._id, userEmail: user.email, ipAddress: req.ip });

  sendTokenResponse(user, 200, res, 'Password reset successful');
};

// @desc    Get current user
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
  const user = await User.findById(req.user._id);
  res.status(200).json({ success: true, data: user });
};

module.exports = { register, login, logout, refreshToken, forgotPassword, resetPassword, getMe };
