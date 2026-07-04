const SystemLog = require('../models/SystemLog');

/**
 * Create a system log entry
 */
const createLog = async ({ action, userId, userEmail, userRole, details, ipAddress, userAgent, level = 'info', statusCode }) => {
  try {
    await SystemLog.create({ action, userId, userEmail, userRole, details, ipAddress, userAgent, level, statusCode });
  } catch (error) {
    console.error('Failed to write system log:', error.message);
  }
};

/**
 * Express middleware to log requests automatically
 */
const requestLogger = async (req, res, next) => {
  res.on('finish', () => {
    if (req.user && res.statusCode >= 400) {
      createLog({
        action: `${req.method} ${req.originalUrl}`,
        userId: req.user._id,
        userEmail: req.user.email,
        userRole: req.user.role,
        ipAddress: req.ip,
        userAgent: req.get('User-Agent'),
        level: res.statusCode >= 500 ? 'error' : 'warn',
        statusCode: res.statusCode,
      });
    }
  });
  next();
};

module.exports = { createLog, requestLogger };
