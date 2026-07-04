const express = require('express');
const router = express.Router();
const { getProgress, logProgress, updateProgress, deleteProgress, getProgressSummary } = require('../controllers/progressController');
const { protect, authorizeRoles } = require('../middleware/auth');

router.get('/', protect, getProgress);
router.get('/summary', protect, authorizeRoles('user'), getProgressSummary);
router.post('/', protect, authorizeRoles('user'), logProgress);
router.put('/:id', protect, updateProgress);
router.delete('/:id', protect, deleteProgress);

module.exports = router;
