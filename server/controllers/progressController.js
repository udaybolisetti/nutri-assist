const Progress = require('../models/Progress');
const Client = require('../models/Client');

// @desc    Get progress entries
// @route   GET /api/progress
// @access  User (own), Dietitian (clients), Admin
const getProgress = async (req, res) => {
  const { startDate, endDate, page = 1, limit = 30, clientId } = req.query;
  let query = {};

  if (req.user.role === 'user') {
    const client = await Client.findOne({ userId: req.user._id });
    if (!client) return res.status(200).json({ success: true, count: 0, data: [] });
    query.clientId = client._id;
  } else if (req.user.role === 'dietitian' && clientId) {
    query.clientId = clientId;
  } else if (clientId) {
    query.clientId = clientId;
  }

  if (startDate || endDate) {
    query.date = {};
    if (startDate) query.date.$gte = new Date(startDate);
    if (endDate) query.date.$lte = new Date(endDate);
  }

  const total = await Progress.countDocuments(query);
  const progress = await Progress.find(query)
    .sort('-date')
    .limit(limit * 1)
    .skip((page - 1) * limit);

  res.status(200).json({
    success: true,
    count: progress.length,
    total,
    page: parseInt(page),
    pages: Math.ceil(total / limit),
    data: progress,
  });
};

// @desc    Log progress for today
// @route   POST /api/progress
// @access  User
const logProgress = async (req, res) => {
  const client = await Client.findOne({ userId: req.user._id });
  if (!client) {
    return res.status(404).json({ success: false, message: 'Client profile not found' });
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Upsert: update if exists, create if not
  const progress = await Progress.findOneAndUpdate(
    { clientId: client._id, date: today },
    { ...req.body, clientId: client._id, date: today },
    { new: true, upsert: true, runValidators: true }
  );

  res.status(200).json({ success: true, message: 'Progress logged', data: progress });
};

// @desc    Update a progress entry
// @route   PUT /api/progress/:id
// @access  User
const updateProgress = async (req, res) => {
  const progress = await Progress.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  if (!progress) {
    return res.status(404).json({ success: false, message: 'Progress entry not found' });
  }

  res.status(200).json({ success: true, message: 'Progress updated', data: progress });
};

// @desc    Delete a progress entry
// @route   DELETE /api/progress/:id
// @access  User, Admin
const deleteProgress = async (req, res) => {
  const progress = await Progress.findByIdAndDelete(req.params.id);
  if (!progress) {
    return res.status(404).json({ success: false, message: 'Progress entry not found' });
  }
  res.status(200).json({ success: true, message: 'Progress entry deleted' });
};

// @desc    Get summary stats for dashboard
// @route   GET /api/progress/summary
// @access  User
const getProgressSummary = async (req, res) => {
  const client = await Client.findOne({ userId: req.user._id });
  if (!client) {
    return res.status(200).json({ success: true, data: null });
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const todayProgress = await Progress.findOne({ clientId: client._id, date: today });

  // Last 7 days
  const sevenDaysAgo = new Date(today);
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  const weeklyData = await Progress.find({
    clientId: client._id,
    date: { $gte: sevenDaysAgo },
  }).sort('date');

  // Last 30 days
  const thirtyDaysAgo = new Date(today);
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const monthlyData = await Progress.find({
    clientId: client._id,
    date: { $gte: thirtyDaysAgo },
  }).sort('date');

  res.status(200).json({
    success: true,
    data: { today: todayProgress, weekly: weeklyData, monthly: monthlyData, client },
  });
};

module.exports = { getProgress, logProgress, updateProgress, deleteProgress, getProgressSummary };
