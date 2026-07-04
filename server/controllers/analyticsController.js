const User = require('../models/User');
const Client = require('../models/Client');
const MealPlan = require('../models/MealPlan');
const Progress = require('../models/Progress');
const Appointment = require('../models/Appointment');
const SystemLog = require('../models/SystemLog');

// @desc    Get admin platform analytics
// @route   GET /api/analytics/admin
// @access  Admin
const getAdminAnalytics = async (req, res) => {
  const [
    totalUsers,
    totalDietitians,
    totalClients,
    totalMealPlans,
    totalAppointments,
    pendingDietitians,
    recentUsers,
    recentLogs,
  ] = await Promise.all([
    User.countDocuments({ role: 'user' }),
    User.countDocuments({ role: 'dietitian' }),
    Client.countDocuments(),
    MealPlan.countDocuments(),
    Appointment.countDocuments(),
    User.countDocuments({ role: 'dietitian', isApproved: false }),
    User.find().sort('-createdAt').limit(5).select('name email role createdAt profileImage'),
    SystemLog.find().sort('-createdAt').limit(10),
  ]);

  // Monthly registrations (last 6 months)
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

  const monthlyRegistrations = await User.aggregate([
    { $match: { createdAt: { $gte: sixMonthsAgo } } },
    {
      $group: {
        _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
        count: { $sum: 1 },
        users: { $sum: { $cond: [{ $eq: ['$role', 'user'] }, 1, 0] } },
        dietitians: { $sum: { $cond: [{ $eq: ['$role', 'dietitian'] }, 1, 0] } },
      },
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } },
  ]);

  res.status(200).json({
    success: true,
    data: {
      stats: { totalUsers, totalDietitians, totalClients, totalMealPlans, totalAppointments, pendingDietitians },
      recentUsers,
      recentLogs,
      monthlyRegistrations,
    },
  });
};

// @desc    Get dietitian dashboard analytics
// @route   GET /api/analytics/dietitian
// @access  Dietitian
const getDietitianAnalytics = async (req, res) => {
  const [
    totalClients,
    activeMealPlans,
    pendingAppointments,
    recentClients,
  ] = await Promise.all([
    Client.countDocuments({ dietitianId: req.user._id }),
    MealPlan.countDocuments({ dietitianId: req.user._id, isActive: true }),
    Appointment.countDocuments({ dietitianId: req.user._id, status: 'pending' }),
    Client.find({ dietitianId: req.user._id })
      .populate('userId', 'name email profileImage createdAt')
      .sort('-createdAt')
      .limit(5),
  ]);

  // Weekly new clients
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  const newClientsThisWeek = await Client.countDocuments({
    dietitianId: req.user._id,
    createdAt: { $gte: sevenDaysAgo },
  });

  res.status(200).json({
    success: true,
    data: { totalClients, activeMealPlans, pendingAppointments, newClientsThisWeek, recentClients },
  });
};

// @desc    Get system logs (admin only)
// @route   GET /api/analytics/logs
// @access  Admin
const getSystemLogs = async (req, res) => {
  const { page = 1, limit = 20, level, userId } = req.query;
  const query = {};
  if (level) query.level = level;
  if (userId) query.userId = userId;

  const total = await SystemLog.countDocuments(query);
  const logs = await SystemLog.find(query)
    .populate('userId', 'name email')
    .sort('-createdAt')
    .limit(limit * 1)
    .skip((page - 1) * limit);

  res.status(200).json({
    success: true,
    count: logs.length,
    total,
    page: parseInt(page),
    pages: Math.ceil(total / limit),
    data: logs,
  });
};

module.exports = { getAdminAnalytics, getDietitianAnalytics, getSystemLogs };
