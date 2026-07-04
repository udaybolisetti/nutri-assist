const Notification = require('../models/Notification');

// @desc    Get notifications for current user
// @route   GET /api/notifications
// @access  Private
const getNotifications = async (req, res) => {
  const { page = 1, limit = 20, unreadOnly } = req.query;
  const query = { userId: req.user._id };
  if (unreadOnly === 'true') query.read = false;

  const total = await Notification.countDocuments(query);
  const unreadCount = await Notification.countDocuments({ userId: req.user._id, read: false });

  const notifications = await Notification.find(query)
    .sort('-createdAt')
    .limit(limit * 1)
    .skip((page - 1) * limit);

  res.status(200).json({ success: true, count: notifications.length, total, unreadCount, data: notifications });
};

// @desc    Mark notification(s) as read
// @route   PUT /api/notifications/read
// @access  Private
const markAsRead = async (req, res) => {
  const { ids } = req.body; // optional array of IDs; if empty, mark all

  if (ids && ids.length > 0) {
    await Notification.updateMany({ _id: { $in: ids }, userId: req.user._id }, { read: true });
  } else {
    await Notification.updateMany({ userId: req.user._id }, { read: true });
  }

  res.status(200).json({ success: true, message: 'Notifications marked as read' });
};

// @desc    Delete a notification
// @route   DELETE /api/notifications/:id
// @access  Private
const deleteNotification = async (req, res) => {
  await Notification.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
  res.status(200).json({ success: true, message: 'Notification deleted' });
};

module.exports = { getNotifications, markAsRead, deleteNotification };
