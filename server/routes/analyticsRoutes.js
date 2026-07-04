const express = require('express');
const router = express.Router();
const { getAdminAnalytics, getDietitianAnalytics, getSystemLogs } = require('../controllers/analyticsController');
const { protect, authorizeRoles } = require('../middleware/auth');

router.get('/admin', protect, authorizeRoles('admin'), getAdminAnalytics);
router.get('/dietitian', protect, authorizeRoles('admin', 'dietitian'), getDietitianAnalytics);
router.get('/logs', protect, authorizeRoles('admin'), getSystemLogs);

module.exports = router;
